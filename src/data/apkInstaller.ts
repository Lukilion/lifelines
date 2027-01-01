import { registerPlugin } from '@capacitor/core';

export interface ApkInstallResult {
  status: 'installer-opened' | 'permission-required';
}

interface ApkInstallerPlugin {
  installFromUrl(options: {
    url: string;
    sha256?: string;
  }): Promise<ApkInstallResult>;
}

export const ApkInstaller = registerPlugin<ApkInstallerPlugin>('ApkInstaller');
