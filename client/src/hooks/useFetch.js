import { useState, useEffect } from 'react';

// Generic fetch hook — handles loading, error, and data states
// Usage: const { data, isLoading, error, refetch } = useFetch(fetchFn, [deps])
const useFetch = (fetchFn, deps = []) => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const execute = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetchFn();
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    execute();
  }, deps);

  return { data, isLoading, error, refetch: execute };
};

export default useFetch;
