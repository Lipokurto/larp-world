import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';

import { Main } from './pages/main/main';

import {
  Actions, Battle, Camp,
  Resources, General, Psycho,
  FinalBattle, Injury, Plague,
  Priesthood,
} from './pages/rules';

import {
  BuildCalc, CharCalc, HealCalc,
  HouseCalc,
} from './pages/help';

import {
  Culture, GlobalMap, People,
  Politic, WarBands, Cities,
  Monsters, Activities,
} from './pages/world';

import {
  PlayerRegistry, TeamRegistry, BuildingRegistry,
} from './pages/player';

import { About } from './pages/about/about';
import { CargoVisual, Navigation } from './components';
import { More } from './pages/more/more';
import { PayRegistry } from './pages/player/pay-registry';
import { Conf } from './pages/conf/conf';
import { UserPage } from './pages/user/user-page';
import { useAppSelector } from './redux/hooks';
import { UserEmptyPage } from './pages/user/user-empty-page';
import { AuthCallback } from './pages/main/AuthCallback';

import s from './app.module.css';

function AppContent(): JSX.Element {
  const { user } = useAppSelector((state) => state.user);
  const location = useLocation();
  const isMain = location.pathname === '/';
  const isRegistration = location.pathname === '/player/registration' ||
    location.pathname === '/player/regbuild' ||
    location.pathname === '/player/regpay';

  return (
    <div className={isRegistration ? `${s.app} ${s.registrationApp}` : s.app}>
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
        <Route path='/world/war-bands' element={<WarBands />} />
        <Route path='/world/people' element={<People />} />
        <Route path='/world/monsters' element={<Monsters />} />
        <Route path='/world/activities' element={<Activities />} />

        <Route path='/help/char-calc' element={<CharCalc />} />
        <Route path='/help/cargo-calc' element={<CargoVisual />} />
        <Route path='/help/build-calc' element={<BuildCalc />} />
        <Route path='/help/heal-calc' element={<HealCalc />} />
        <Route path='/help/house-calc' element={<HouseCalc />} />

        <Route path='/player/registration' element={<PlayerRegistry />} />
        <Route path='/player/regband' element={<TeamRegistry />} />
        <Route path='/player/regbuild' element={<BuildingRegistry />} />
        <Route path='/player/regpay' element={<PayRegistry />} />

        <Route path='/about' element={<About />} />
        <Route path='/more' element={<More />} />
        <Route path='/vk-policy' element={<Conf />} />
        <Route path='/user' element={user?.id ? <UserPage vkId={user?.id}/> : <UserEmptyPage />} />
      </Routes>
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