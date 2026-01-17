"use client";

import { useCallback } from "react";
import { Client } from "xrpl";
import { WSS_URL } from "@/config/app";
import { toast } from "sonner";
import { useNetworkStore } from "@/store/network-store";

export function useNetwork() {
  const { client, isConnected, setClient, setIsConnected } = useNetworkStore();

  const connect = useCallback(async () => {
    try {
      const newClient = new Client(WSS_URL);
      await newClient.connect();
      setClient(newClient);
      setIsConnected(true);
      toast.success("ネットワークに接続しました");
    } catch (error) {
      toast.error("ネットワークへの接続に失敗しました");
      throw error;
    }
  }, [setClient, setIsConnected]);

  const disconnect = useCallback(async () => {
    try {
      if (client) {
        await client.disconnect();
        setClient(null);
        setIsConnected(false);
        toast.success("ネットワークから切断しました");
      }
    } catch (error) {
      toast.error("ネットワークからの切断に失敗しました");
      throw error;
    }
  }, [client, setClient, setIsConnected]);

  return {
    client,
    isConnected,
    connect,
    disconnect,
  };
}
