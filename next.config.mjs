/** @type {import('next').NextConfig} */
const nextConfig = {
  // Empty turbopack config to silence the warning
  turbopack: {},
  // Keep the native ONNX runtime + transformers out of the bundler.
  // These load real .node binaries at runtime and must not be bundled.
  serverExternalPackages: ['@xenova/transformers', 'onnxruntime-node'],
};

export default nextConfig;
