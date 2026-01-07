
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Login } from './components/Login';
import { PatientList } from './components/PatientList';
import { PatientForm } from './components/PatientForm';
import { PatientDetailView } from './components/PatientDetailView';
import { PatientRecord } from './types';
import { storageService } from './services/storageService';

enum View {
  LOGIN,
  LIST,
  FORM,
  DETAIL
}

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<string | null>(localStorage.getItem('neuro_icu_user'));
  const [currentView, setCurrentView] = useState<View>(currentUser ? View.LIST : View.LOGIN);
  const [patients, setPatients] = useState<PatientRecord[]>([]);
  const [activePatient, setActivePatient] = useState<PatientRecord | undefined>(undefined);

  useEffect(() => {
    if (currentUser) {
      setPatients(storageService.getAll());
    }
  }, [currentUser]);

  const handleLogin = (username: string) => {
    localStorage.setItem('neuro_icu_user', username);
    setCurrentUser(username);
    setCurrentView(View.LIST);
  };

  const handleLogout = () => {
    localStorage.removeItem('neuro_icu_user');
    setCurrentUser(null);
    setCurrentView(View.LOGIN);
  };

  const handleAddNew = () => {
    setActivePatient(undefined);
    setCurrentView(View.FORM);
  };

  const handleEdit = (patient: PatientRecord) => {
    setActivePatient(patient);
    setCurrentView(View.FORM);
  };

  const handleViewDetails = (patient: PatientRecord) => {
    setActivePatient(patient);
    setCurrentView(View.DETAIL);
  };

  const handleSave = (record: PatientRecord) => {
    storageService.save(record);
    setPatients(storageService.getAll());
    setCurrentView(View.LIST);
  };

  const handleDelete = (id: string) => {
    storageService.delete(id);
    setPatients(storageService.getAll());
  };

  return (
    <Layout 
      user={currentUser} 
      onLogout={handleLogout} 
      onGoHome={() => currentView !== View.LOGIN && setCurrentView(View.LIST)}
    >
      {currentView === View.LOGIN && <Login onLogin={handleLogin} />}
      
      {currentView === View.LIST && (
        <PatientList 
          patients={patients} 
          onSelect={handleViewDetails} 
          onAddNew={handleAddNew}
          onDelete={handleDelete}
        />
      )}
      
      {currentView === View.FORM && (
        <PatientForm 
          initialData={activePatient} 
          onSave={handleSave} 
          onCancel={() => setCurrentView(View.LIST)} 
        />
      )}

      {currentView === View.DETAIL && activePatient && (
        <PatientDetailView 
          patient={activePatient}
          onEdit={() => setCurrentView(View.FORM)}
          onBack={() => setCurrentView(View.LIST)}
        />
      )}
    </Layout>
  );
};

export default App;
