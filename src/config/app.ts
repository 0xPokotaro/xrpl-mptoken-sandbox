export const WSS_URL = "wss://s.devnet.rippletest.net:51233/" as const;

export type TestWallet = {
  seed: string;
  address: string;
};

export const USER_WALLET_1: TestWallet = {
  seed: "sEdV2S81o6hngDpJhyx1LyQpYNUQE9b",
  address: "raU2rpkmcs1bquQhGcT5U6UJwveLiKkx6o",
};

export const USER_WALLET_2: TestWallet = {
  seed: "sEd7NPJAgpHwzAFPbhuMkknzMs7vqRN",
  address: "rHX6T2V14SczYYvePLTkPoUhEt64EeWF3b",
};
