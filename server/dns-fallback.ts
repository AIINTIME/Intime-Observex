import dns from "node:dns";
import net from "node:net";

/**
 * Some networks refuse to resolve certain hosts (a router DNS answering "query refused" for *.neon.tech, for example).
 * With fallback servers set, a failed system lookup is retried against those servers. A working system lookup is never
 * touched, so this changes nothing on a healthy network. Node only: it hands sockets a custom lookup.
 */

const RETRYABLE = new Set(["ENOTFOUND", "ESERVFAIL", "EREFUSED", "ECONNREFUSED", "ETIMEOUT", "EAI_AGAIN", "ENODATA"]);

export function createFallbackLookup(servers: string[]): net.LookupFunction {
  const resolver = new dns.Resolver({ timeout: 3000, tries: 2 });
  resolver.setServers(servers);

  return (hostname, options, callback) => {
    const wantAll = Boolean(options.all);
    dns.lookup(hostname, options, (error, address, family) => {
      if (!error || !RETRYABLE.has((error as NodeJS.ErrnoException).code ?? "")) {
        return (callback as (...args: unknown[]) => void)(error, address, family);
      }
      resolver.resolve4(hostname, (resolveError, addresses) => {
        if (resolveError || addresses.length === 0) return callback(error, "", 4);
        if (wantAll) return (callback as (...args: unknown[]) => void)(null, addresses.map((a) => ({ address: a, family: 4 })));
        callback(null, addresses[0]!, 4);
      });
    });
  };
}

/** A pg `stream` factory: a plain TCP socket whose connect() uses the fallback lookup. TLS is layered on top by pg as usual. */
export function createFallbackStream(servers: string[]): () => net.Socket {
  const lookup = createFallbackLookup(servers);
  return () => {
    const socket = new net.Socket();
    const connect = socket.connect.bind(socket) as (options: net.SocketConnectOpts, listener?: () => void) => net.Socket;
    socket.connect = ((port: number, host: string, listener?: () => void) =>
      connect({ port, host, lookup } as net.TcpSocketConnectOpts, listener)) as typeof socket.connect;
    return socket;
  };
}
