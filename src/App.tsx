/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppShell } from './components/layout/AppShell';
import { AcademicExtrasModule } from './components/modules/AcademicExtrasModule';
import { AttendanceModule } from './components/modules/AttendanceModule';
import { CampusSafetyModule } from './components/modules/CampusSafetyModule';
import { FinanceModule } from './components/modules/FinanceModule';
import { GovernanceAndPitchModule } from './components/modules/GovernanceAndPitchModule';
import { HomeworkModule } from './components/modules/HomeworkModule';
import { OperationsExtrasModule } from './components/modules/OperationsExtrasModule';
import { OwnerCommandCenter } from './components/modules/OwnerCommandCenter';
import { ParentStudentPortal } from './components/modules/ParentStudentPortal';
import { PTMModule } from './components/modules/PTMModule';
import { StudentProfile360 } from './components/modules/StudentProfile360';
import { GlobalSearchModal, ToastStack } from './components/ui/DataPrimitives';
import { SchoolProvider, useSchool } from './context/SchoolContext';

const ActiveWorkspace: React.FC = () => {
  const { activeTab } = useSchool();

  switch (activeTab) {
    case 'command':
      return <OwnerCommandCenter />;
    case 'portal':
      return <ParentStudentPortal />;
    case 'attendance':
      return <AttendanceModule />;
    case 'finance':
      return <FinanceModule />;
    case 'homework':
      return <HomeworkModule />;
    case 'ptm':
      return <PTMModule />;
    case 'students':
      return <StudentProfile360 />;
    case 'admissions':
      return <AcademicExtrasModule initialSection="admissions" />;
    case 'exams':
      return <AcademicExtrasModule initialSection="exams" />;
    case 'timetable':
      return <AcademicExtrasModule initialSection="timetable" />;
    case 'transport':
      return <OperationsExtrasModule initialSection="transport" />;
    case 'library':
      return <OperationsExtrasModule initialSection="library" />;
    case 'inventory':
      return <OperationsExtrasModule initialSection="inventory" />;
    case 'hr':
      return <OperationsExtrasModule initialSection="hr" />;
    case 'events':
      return <OperationsExtrasModule initialSection="events" />;
    case 'communication':
      return <CampusSafetyModule initialSection="communication" />;
    case 'safety':
      return <CampusSafetyModule initialSection="safety" />;
    case 'complaints':
      return <CampusSafetyModule initialSection="complaints" />;
    case 'reports':
      return <GovernanceAndPitchModule initialSection="reports" />;
    case 'settings':
      return <GovernanceAndPitchModule initialSection="settings" />;
    case 'pitch':
      return <GovernanceAndPitchModule initialSection="pitch" />;
    default:
      return <OwnerCommandCenter />;
  }
};

export default function App() {
  return (
    <SchoolProvider>
      <AppShell>
        <ActiveWorkspace />
      </AppShell>
      <GlobalSearchModal />
      <ToastStack />
    </SchoolProvider>
  );
}
