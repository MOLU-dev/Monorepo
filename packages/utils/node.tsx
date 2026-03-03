// server/grpcClientNode.ts
import { credentials } from '@grpc/grpc-js';
import { YoutubeCloneClient as NodeYoutubeClient } from '@monorepo/proto/src/gen/Youtube_service_grpc_pb';
import log from 'loglevel';

log.setLevel('debug');

const serverEndpoint = process.env.GRPC_SERVER || 'localhost:8000';

export const grpcClientNode = new NodeYoutubeClient(
  serverEndpoint,                 // no “http://”
  credentials.createInsecure(),
  {
    'grpc.max_receive_message_length': -1,
    'grpc.max_send_message_length': -1,
  }
);

log.debug(`(server) gRPC client initialized: ${serverEndpoint}`);
