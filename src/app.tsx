import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';

import { Main } from './pages/main/main';

import {
  Actions, Battle, Camp,
  Resources, General, Psycho,
  FinalBattle, Injury, Plague,
  Priesthood,
} from './pages/rules';

import {
  BuildCalc, CargoCalc, CharCalc, HealCalc, RecommendationsPage,
} from './pages/help';

import {
  Culture, GlobalMap, People,
  Politic, WarBands, Cities,
  Monsters, Activities,
} from './pages/world';

import {
  PlayerRegistry, TeamRegistry, BuildingRegistry, RoleGridPage,
} from './pages/player';

import { About } from './pages/about/about';
import { Navigation } from './components';
import { More } from './pages/more/more';
import { Conf } from './pages/conf/conf';
import { UserPage } from './pages/user/user-page';
import { useAppSelector } from './redux/hooks';
import { UserEmptyPage } from './pages/user/user-empty-page';
import { AuthCallback } from './pages/main/AuthCallback';
import { LoginPrompt } from './components/login-prompt/login-prompt';

import s from './app.module.css';

function AppContent(): JSX.Element {
  const userId = useAppSelector((state) => state.user.user?.id);
  const location = useLocation();
  const isMain = location.pathname === '/';

  return (
    <div className={isMain ? s.app : `${s.app} ${s.innerApp}`}>
      <meta name="viewport" content="width=device-width, user-scalable=no" />
      {!isMain && <Navigation />}
      <Routes>
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path='/' element={<Main />} />
        <Route path='/rules/general' element={<General />} />
        <Route path='/rules/battle' element={<Battle />} />
        <Route path='/rules/injury' element={<Injury />} />
        <Route path='/rules/location' element={<Camp />} />
        <Route path='/rules/resources' element={<Resources />} />
        <Route path='/rules/actions' element={<Actions />} />
        <Route path='/rules/final-battle' element={<FinalBattle />} />
        <Route path='/rules/psycho' element={<Psycho />} />
        <Route path='/rules/plague' element={<Plague />} />
        <Route path='/rules/priesthood' element={<Priesthood />} />

        <Route path='/world/politic' element={<Politic />} />
        <Route path='/world/culture' element={<Culture />} />
        <Route path='/world/map' element={<GlobalMap />} />
        <Route path='/world/cities' element={<Cities />} />
        <Route path='/world/roles' element={<Navigate to='/player/roles' replace />} />
        <Route path='/world/war-bands' element={<WarBands />} />
        <Route path='/world/people' element={<People />} />
        <Route path='/world/monsters' element={<Monsters />} />
        <Route path='/world/activities' element={<Activities />} />

        <Route path='/help/recommendations' element={<RecommendationsPage />} />
        <Route path='/help/char-calc' element={<CharCalc />} />
        <Route path='/help/cargo-calc' element={<CargoCalc />} />
        <Route path='/help/build-calc' element={<BuildCalc />} />
        <Route path='/help/heal-calc' element={<HealCalc />} />
        <Route path='/help/house-calc' element={<Navigate to='/help/build-calc?tab=house' replace />} />

        <Route path='/player/roles' element={<RoleGridPage />} />
        <Route path='/player/registration' element={<PlayerRegistry />} />
        <Route path='/player/regband' element={<TeamRegistry />} />
        <Route path='/player/regbuild' element={<BuildingRegistry />} />
        <Route path='/player/regpay' element={<Navigate to='/user?tab=pay' replace />} />

        <Route path='/about' element={<About />} />
        <Route path='/more' element={<More />} />
        <Route path='/vk-policy' element={<Conf />} />
        <Route path='/user' element={userId ? <UserPage vkId={userId}/> : <UserEmptyPage />} />
      </Routes>
      <LoginPrompt />
    </div>
  );
}

export default function App(): JSX.Element {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export const DarkApp = App;
