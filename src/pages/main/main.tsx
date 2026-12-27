// eslint-disable jsx-a11y/anchor-is-valid
import React from 'react';
import { NavigateFunction, NavLink, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import Tooltip from 'react-tooltip-lite';

import { SubMenu } from './sub-menu';
import { Logo } from '../../components/logo';
import { Navigation } from '../../components';

import commonPdfIcon from './../../assets/icons/social/commonPdfIcon.png';
import battlePdfIcon from './../../assets/icons/social/battlePdfIcon.png';
import votePdfIcon from './../../assets/icons/social/votePdfIcon.png';
import { RulesPanel } from './rules-panel';

import vkImage from '../../assets/icons/social/vk.png';
import createCabinetImage from '../../assets/icons/social/create-cabinet.svg';
import { CabinetRequestModal, CabinetRequestSuccessModal } from './cabinet-request-modal';
import { isCabinetMissing } from '../user/utils/cabinet-missing';
import { getRules, getVideos } from '../../api/materials';
import { SidePanel } from './side-panel';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { loginFailure, loginStart, loginSuccess } from '../../redux/user-slice';
import { Link, Rules, User } from './type';
import { getAuthUrl } from '../user/utils/auth-utils';
import { confirmDevAuth } from './dev-user';
import { clearCabinetRequestIntent, markCabinetRequestIntent, readCabinetSession } from './cabinet-request-auth';

import s from './main.module.scss';

type Data = {
  type: string,
  version: string,
  link: string,
}

export function Main(): JSX.Element {
  const [videoObject, setVideoObject] = React.useState<Link[]>([]);
  const [isVideoLoading, setIsVideoLoading] = React.useState<boolean>(false);
  const [isAuthOpen, setIsAuthOpen] = React.useState<boolean>(false);
  const [isCabinetRequestOpen, setIsCabinetRequestOpen] = React.useState<boolean>(false);
  const [isCabinetSuccessOpen, setIsCabinetSuccessOpen] = React.useState<boolean>(false);
  const [cabinetVkLink, setCabinetVkLink] = React.useState<string>('');
  const [vkAuthDisabled, setVkAuthDisabled] = React.useState<boolean>(isCabinetMissing());
  const { isAuthenticated, user } = useAppSelector((state) => state.user);
  const navigate: NavigateFunction = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const tooltipRef = React.useRef<HTMLDivElement>(null);
  const authPanelRef = React.useRef<HTMLDivElement>(null);
  const [isRulesLoading, setIsRulesLoading] = React.useState<boolean>(true);
  const [rulesDTO, setRulesDTO] = React.useState<Rules>({
    common: {
      label: '',
      link: '',
      icon: '',
    },
    battle: {
      label: '',
      link: '',
      icon: '',
    },
    vote: {
      label: '',
      link: '',
      icon: '',
    },
  });

  React.useEffect(() => {
    const fetchPlayerInfo = async () => {
      setIsVideoLoading(true);
      try {
        const response = await axios.get(getVideos, { params: { page: 'main' } });
        const videoItems: Link[] = response.data.map((item: Link) => {
          if (item.page === 'main') {
            return ({
              id: item.id,
              link: item.link,
            });
          }
        });

        setVideoObject(videoItems);
      } catch (err) {
        toast.error('Ошибка при получении данных');
      }
      setIsVideoLoading(false);
    }

    const fetchRules = async () => {
      setIsRulesLoading(true);
      try {
        const response = await axios.get(getRules);
        const rulesDTO = {
          common: {
            link: response.data.find((p: Data) => p.type === 'common')?.link,
            label: `Общие правила v${response.data.find((p: Data) => p.type === 'common')?.version}`,
            icon: commonPdfIcon,
          },
          battle: {
            link: response.data.find((p: Data) => p.type === 'battle')?.link,
            label: `Боевые ивенты v${response.data.find((p: Data) => p.type === 'battle')?.version}`,
            icon: battlePdfIcon,
          },
          vote: {
            link: response.data.find((p: Data) => p.type === 'vote')?.link,
            label: `Политика v${response.data.find((p: Data) => p.type === 'vote')?.version}`,
            icon: votePdfIcon,
          },
        }

        setRulesDTO(rulesDTO);
      } catch (err) {
        toast.error('Ошибка при получении данных');
      } finally {
        setIsRulesLoading(false);
      }
    }

    fetchRules();
    fetchPlayerInfo();
  }, []);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        tooltipRef.current &&
        event.target instanceof Node &&
        !tooltipRef.current.contains(event.target) &&
        !authPanelRef.current?.contains(event.target)
      ) {
        setIsAuthOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleUserCheck = React.useCallback(() => {
    if (isAuthenticated) {
      return navigate('/user');
    }

    if (!isAuthOpen) {
      setVkAuthDisabled(isCabinetMissing());
      return setIsAuthOpen(true);
    }

    return setIsAuthOpen(false);
  }, [isAuthenticated, isAuthOpen, navigate]);

  const handleLogin = React.useCallback(async (e: React.MouseEvent) => {
    e.nativeEvent.stopImmediatePropagation();

    if (vkAuthDisabled) {
      return;
    }

    try {
      dispatch(loginStart());
      clearCabinetRequestIntent();

      if (process.env.REACT_APP_NEW === 'prod') {
        const clientId = process.env.REACT_APP_VK_ID;
        const redirectUri = `${window.location.origin}/auth/callback`;
        const scope = 'offline';

        const authUrl = await getAuthUrl(clientId, redirectUri, scope);
        window.location.href = authUrl;
      } else {
        const user = await confirmDevAuth();
        dispatch(loginSuccess(user));
        navigate('/user');
      }
    } catch (error: any) {
      dispatch(loginFailure(error.message));
      toast.error('Ошибка авторизации');
    }
  }, [dispatch, navigate, vkAuthDisabled]);

  const openCabinetForm = React.useCallback(async (signedIn: User) => {
    const session = await readCabinetSession(signedIn);

    if (session.kind === 'cabinet') {
      navigate('/user');
      return;
    }

    if (session.kind === 'blocked') {
      toast.error(session.message);
      return;
    }

    setCabinetVkLink(session.vkLink);
    setIsCabinetRequestOpen(true);
  }, [navigate]);

  React.useEffect(() => {
    const params = new URLSearchParams(location.search);

    if (params.get('cabinet') !== 'request' || !user?.accessToken) {
      return;
    }

    navigate('/', { replace: true });
    openCabinetForm(user);
  }, [location.search, navigate, openCabinetForm, user]);

  const handleOpenCabinetRequest = React.useCallback(async (e: React.MouseEvent) => {
    e.nativeEvent.stopImmediatePropagation();
    setIsAuthOpen(false);

    if (user?.accessToken) {
      await openCabinetForm(user);
      return;
    }

    try {
      dispatch(loginStart());
      markCabinetRequestIntent();

      if (process.env.REACT_APP_NEW === 'prod') {
        const clientId = process.env.REACT_APP_VK_ID;
        const redirectUri = `${window.location.origin}/auth/callback`;
        const authUrl = await getAuthUrl(clientId, redirectUri, 'offline');
        window.location.href = authUrl;
        return;
      }

      const signedIn = await confirmDevAuth(true);
      dispatch(loginSuccess(signedIn));
      await openCabinetForm(signedIn);
    } catch (error: any) {
      dispatch(loginFailure(error.message));
      toast.error('Ошибка авторизации');
    }
  }, [dispatch, openCabinetForm, user]);

  const renderVideos = React.useMemo(() => {
    if (isVideoLoading || videoObject.length === 0) {
      return null;
    }

    return (
      <div className={s.subMenuContainer}>
        {videoObject.map((e) => {
          return (
            <div key={e.id}>
              <SubMenu
                obj={e}
              />
            </div>
          )
        })}
      </div>
    )
  }, [videoObject, isVideoLoading]);

  const renderAuthButton = React.useMemo(() => {
    return (
      <div ref={authPanelRef} className={s.authPanel}>
        <div className={s.authAction}>
          <div className={s.authCaption}>Авторизация</div>
          <div className={s.authCaption}>через ВК</div>
          <button
            type='button'
            className={vkAuthDisabled ? s.authIconButtonDisabled : s.authIconButton}
            onClick={handleLogin}
            disabled={vkAuthDisabled}
            aria-label='Авторизация через ВК'
          >
            <img src={vkImage} width={50} alt='' />
          </button>
        </div>
        <div className={s.authAction}>
          <div className={s.authCaption}>Создать личный кабинет</div>
          <button
            type='button'
            className={s.authIconButton}
            onClick={handleOpenCabinetRequest}
            aria-label='Создать личный кабинет'
          >
            <img src={createCabinetImage} width={50} alt='' />
          </button>
        </div>
      </div>
    )
  }, [handleLogin, handleOpenCabinetRequest, vkAuthDisabled]);

  return (
    <>
      <div className={s.container} style={{ opacity: isAuthOpen ? 0.8 : 1 }}>
        <div className={s.hero}>
          <div className={s.navigation}>
            <Navigation />
          </div>

          <div className={s.logo}>
            <Logo />
          </div>

          <div className={s.buttons}>
            <NavLink className={`${s.mainButton} ${s.registerButton}`} to='/player/registration'>
              <span>Регистрация на игру</span>
            </NavLink>

            <div className={s.menuRow}>
              <div ref={tooltipRef} className={s.mainButton} onClick={handleUserCheck}>
                <Tooltip
                  content={renderAuthButton}
                  background='#1a1210'
                  tipContentClassName={s.side_panel}
                  direction="top"
                  isOpen={isAuthOpen}
                  useHover={false}
                  tipContentHover={false}
                >
                  <span>Личный кабинет</span>
                </Tooltip>
              </div>

              <RulesPanel rulesDTO={rulesDTO} isLoading={isRulesLoading} />

              <NavLink className={s.mainButton} to='/about'>
                <span>О мероприятии</span>
              </NavLink>
            </div>

            <div className={s.social}>
              <SidePanel />
            </div>

            <NavLink className={s.policy} to='/vk-policy'>Политика конфиденциальности</NavLink>
          </div>
        </div>

        {renderVideos}
      </div>

      {isCabinetRequestOpen && user?.accessToken && (
        <CabinetRequestModal
          accessToken={user.accessToken}
          vkLink={cabinetVkLink}
          onClose={() => setIsCabinetRequestOpen(false)}
          onCreated={() => {
            setIsCabinetRequestOpen(false);
            setIsCabinetSuccessOpen(true);
          }}
        />
      )}

      {isCabinetSuccessOpen && (
        <CabinetRequestSuccessModal onClose={() => setIsCabinetSuccessOpen(false)} />
      )}

      <Toaster
        position="bottom-left"
        reverseOrder={false}
      />
    </>
  )
}
