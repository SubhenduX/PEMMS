import React from 'react';
import { User } from '../../types';
import { PmChecklistSettings } from './PmChecklistSettings';

interface PmSettingsViewProps {
  currentUser: User;
  onDataChanged: () => void;
}

export const PmSettingsView: React.FC<PmSettingsViewProps> = ({ currentUser, onDataChanged }) => {
  return <PmChecklistSettings currentUser={currentUser} onDataChanged={onDataChanged} />;
};
