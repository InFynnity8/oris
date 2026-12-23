const Constants = {
  expoConfig: { name: 'Oris', version: process.env.NEXT_PUBLIC_APP_VERSION ?? '1.2.0', extra: {} as Record<string, unknown> },
  easConfig: null as null | { projectId?: string },
  appOwnership: null,
  executionEnvironment: 'web',
};

export default Constants;
