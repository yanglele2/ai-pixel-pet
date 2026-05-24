export interface DesktopShellBridge {
  isAvailable: boolean;
  setAlwaysOnTop(enabled: boolean): Promise<void>;
  beginDrag(): void;
}

export const desktopShellBridge: DesktopShellBridge = {
  isAvailable: false,
  async setAlwaysOnTop(_enabled: boolean): Promise<void> {
    return Promise.resolve();
  },
  beginDrag(): void {
    return undefined;
  }
};
