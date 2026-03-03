// packages/proto/scripts/generate-code.js
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

// Configuration - Update these paths according to your project structure
const PROTO_SRC_DIR = '/home/molu/Desktop/Molu/youtube/proto';
const OUT_DIR = path.join(__dirname, '..', 'src', 'gen'); // For Node.js microservices
//const WEB_OUT_DIR = '/home/molu/Desktop/projects/Monorepo/packages/ui/src/proto'; // For frontend

// Plugin paths
const NODE_BIN = path.join(__dirname, '..', '..', '..', 'node_modules', '.bin');
const GRPC_PLUGIN = path.join(NODE_BIN, 'grpc_tools_node_protoc_plugin');
const WEB_PLUGIN = path.join(NODE_BIN, 'protoc-gen-grpc-web');

// Ensure output directories exist
[OUT_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`Created directory: ${dir}`);
  }
});

// Generate Node.js gRPC code
console.log('Generating Node.js gRPC code...');
try {
  const nodeCommand = [
    'protoc',
    `-I=${PROTO_SRC_DIR}`,
    `--js_out=import_style=commonjs,binary:${OUT_DIR}`,
    `--grpc_out=grpc_js:${OUT_DIR}`,
    `--plugin=protoc-gen-grpc=${GRPC_PLUGIN}`,
    `${PROTO_SRC_DIR}/*.proto`
  ].join(' ');

  execSync(nodeCommand, { stdio: 'inherit' });
  console.log('✅ Node.js code generation successful!');
} catch (error) {
  console.error('❌ Node.js code generation failed:', error);
}

// Generate gRPC-Web code
console.log('Generating gRPC-Web code...');
try {
  const webCommand = [
    'protoc',
    `-I=${PROTO_SRC_DIR}`,
    `--js_out=import_style=commonjs,binary:${OUT_DIR}`,
    `--grpc-web_out=import_style=typescript,mode=grpcwebtext:${OUT_DIR}`,
    `--plugin=protoc-gen-grpc-web=${WEB_PLUGIN}`,
    `${PROTO_SRC_DIR}/*.proto`
  ].join(' ');

  execSync(webCommand, { stdio: 'inherit' });
  console.log('✅ gRPC-Web code generation successful!');
} catch (error) {
  console.error('❌ gRPC-Web code generation failed:', error);
}