import { createContext, useContext, useState } from 'react';

const initialMakers = [];

const initialModels = [];

const MakeModelsContext = createContext(null);

export const MakeModelsProvider = ({ children }) => {
  const [makers, setMakers] = useState(initialMakers);
  const [models, setModels] = useState(initialModels);

  const addMaker = (name) => {
    const newMaker = { id: 'm' + Date.now(), name, status: 'active' };
    setMakers(prev => [...prev, newMaker]);
    return newMaker;
  };

  const updateMaker = (id, data) =>
    setMakers(prev => prev.map(m => m.id === id ? { ...m, ...data } : m));

  const deleteMaker = (id) => {
    setMakers(prev => prev.filter(m => m.id !== id));
    setModels(prev => prev.filter(m => m.makerId !== id));
  };

  const addModel = (makerId, makerName, name) => {
    const newModel = { id: 'mod' + Date.now(), makerId, makerName, name, status: 'active' };
    setModels(prev => [...prev, newModel]);
    return newModel;
  };

  const updateModel = (id, data) =>
    setModels(prev => prev.map(m => m.id === id ? { ...m, ...data } : m));

  const deleteModel = (id) =>
    setModels(prev => prev.filter(m => m.id !== id));

  return (
    <MakeModelsContext.Provider value={{
      makers, models,
      addMaker, updateMaker, deleteMaker,
      addModel, updateModel, deleteModel,
    }}>
      {children}
    </MakeModelsContext.Provider>
  );
};

export const useMakeModels = () => useContext(MakeModelsContext);
