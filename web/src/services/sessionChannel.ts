const CHANNEL_NAME = 'denktask-session';

export interface SessionChannel {
  /** Diğer sekmelere hesabın değiştiğini bildirir. */
  announce: () => void;
  close: () => void;
}

export function openSessionChannel(onChange: () => void): SessionChannel {
  let channel: BroadcastChannel;
  try {
    channel = new BroadcastChannel(CHANNEL_NAME);
  } catch {
    // Bazı tarayıcılar site verisi engelliyken kanalı da kapatır.
    return { announce: () => undefined, close: () => undefined };
  }
  channel.onmessage = onChange;
  return {
    announce: () => channel.postMessage('changed'),
    close: () => channel.close(),
  };
}
