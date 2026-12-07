import { useEffect, useState } from "react";
import { request } from "./api";

export default function useResource(path, token, revision) {
  const [data, setData] = useState(undefined);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    setData(undefined);
    setError("");

    request(path, { token, signal: controller.signal }).then(
      (result) => { if (!controller.signal.aborted) setData(result); },
      (failure) => { if (!controller.signal.aborted) setError(failure.message); }
    );
    return () => controller.abort();
  }, [path, token, revision]);

  return { data, setData, error, loading: Boolean(path) && data === undefined && !error };
}
