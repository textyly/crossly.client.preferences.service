export type ServerConfig = {
    port: number;
};

export interface IHttpServer {
    start(): Promise<void>;
    stop(): Promise<void>;
}
