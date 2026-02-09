import { createContext, useState, useContext } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

  const [userId, setUserId] = useState( localStorage.getItem("userid") || null );

  const [user, setUser] = useState( JSON.parse(localStorage.getItem("user")) || null );

  const login = (userId) => {
    setUserId(userId);
    localStorage.setItem("userid", userId);
  };

  const logout = () => {
    setUserId(null);
    setUser(null);
    localStorage.removeItem("userid");
    localStorage.removeItem("user");
  };

  const setUserInfo = (user) => {
    setUser(user);
    localStorage.setItem("user", JSON.stringify(user));
  };

  const updateUser = (updates) => {
    setUser(prev => {
      const newUser = { ...prev, ...updates };
      localStorage.setItem("user", JSON.stringify(newUser));
      return newUser;
    });
  };

  return (
    <AuthContext.Provider value={{ userId, user, login, logout, setUserInfo, updateUser }}>
      {children}
    </AuthContext.Provider>
  );


};

export const useAuth = () => useContext(AuthContext);
