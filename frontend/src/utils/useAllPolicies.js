import { useState, useEffect, useMemo } from 'react';

export const useAllPolicies = (show) => {
  const [data, setData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (show) {
      setIsLoading(true);
      fetch('http://localhost:5000/allPolicies')
        .then(res => res.json())
        .then(json => {
          setData(json);
          setIsLoading(false);
        });
    }
  }, [show]);

  // useMemo prevents recalculating the filter on every tiny render 
  // unless the data or searchTerm actually changes.
  const filtered = useMemo(() => {
    return data.filter(p => 
      p.policyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.policyNumber.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [data, searchTerm]);

  return { filtered, searchTerm, setSearchTerm, isLoading };
};