export enum ExecutionEnvironment {
  Bare = 'bare',
  Standalone = 'standalone',
  StoreClient = 'storeClient',
}

export default {
  executionEnvironment: ExecutionEnvironment.Bare,
  expoConfig: { scheme: 'pareja', extra: { eas: { projectId: 'project-1' } } },
};
