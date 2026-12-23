// eslint-disable jsx-a11y/anchor-is-valid
import React from 'react';
import { NavigateFunction, NavLink, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import Tooltip from 'react-tooltip-lite';

import { SubMenu } from './sub-menu';
import { Logo } from '../../components/logo';
import { Navigation, NavigationModal, useResize } from '../../components';
import { rules } from '../../components/navigation/lists';

import commonPdfIcon from './../../assets/icons/social/commonPdfIcon.png';
import battlePdfIcon from './../../assets/icons/social/battlePdfIcon.png';
import votePdfIcon from './../../assets/icons/social/votePdfIcon.png';
import mainButton from '../../assets/background/main_Button.png';

import vkImage from '../../assets/icons/social/vk.png';
import staticLogo from '../../assets/logo-2027.png';
import { getRules, getVideos } from '../../api/materials';
import { SidePanel } from './side-panel';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { loginFailure, loginStart, loginSuccess } from '../../redux/user-slice';
import { Link } from './type';
import { getAuthUrl } from '../user/utils/auth-utils';

import s from './main.module.scss';

type RuleItem = {
  label: string,
  link: string,
  icon: string,
}

export type Rules = {
  common: RuleItem,
  battle: RuleItem,
  vote: RuleItem,
}

type Data = {
  type: string,
  version: string,
  link: string,
}

export function Main(): JSX.Element {
  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const [videoObject, setVideoObject] = React.useState<Link[]>([]);
  const [isVideoLoading, setIsVideoLoading] = React.useState<boolean>(false);
  const [isAuthOpen, setIsAuthOpen] = React.useState<boolean>(false);
  const { isAuthenticated } = useAppSelector((state) => state.user);
  const navigate: NavigateFunction = useNavigate();
  const dispatch = useAppDispatch();
  const tooltipRef = React.useRef<HTMLDivElement>(null);
  const imgRef = React.useRef<HTMLImageElement>(null);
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

  const { width } = useResize();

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
        !imgRef.current?.contains(event.target)
      ) {
        setIsAuthOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleClick = React.useCallback(() => {
    setIsOpen(true);
  }, []);

  const handleUserCheck = React.useCallback(() => {
    if (isAuthenticated) {
      return navigate('/user');
    }

    if (!isAuthOpen) {
      return setIsAuthOpen(true);
    }

    return setIsAuthOpen(false);
  }, []);

const handleLogin = React.useCallback(async (e: React.MouseEvent) => {
  e.nativeEvent.stopImmediatePropagation();

    try {
      dispatch(loginStart());

      const clientId = process.env.REACT_APP_VK_ID;
      const redirectUri = `${window.location.origin}/auth/callback`;
      const scope = 'offline'; // Укажите нужные права доступа

      const authUrl = await getAuthUrl(clientId, redirectUri, scope);
      window.location.href = authUrl; // Перенаправляем пользователя
    } catch (error: any) {
      dispatch(loginFailure(error.message));
      toast.error('Ошибка авторизации');
    }
  }, [dispatch]);

  const renderLogo = React.useMemo(() => {
    return width < 800 ? <img src={staticLogo} alt='' width={200} style={{ marginLeft:'-100px' }}/> : <Logo />
  }, [width]);

  const renderVideos = React.useMemo(() => {
    if (isVideoLoading) {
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
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ fontSize: '15px' }}>Авторизация</div>
        <div style={{ marginBottom: 10, fontSize: '15px' }}>через ВК</div>
        <img ref={imgRef} src={vkImage} width={50} onClick={handleLogin} />
      </div>
    )
  }, [imgRef]);

  return (
    <>
      <div className={s.container} style={{ opacity: isAuthOpen ? 0.8 : 1 }}>
        <div className={s.navigation}>
          <Navigation />
        </div>

        <div className={s.buttons}>
          <NavLink className={s.mainButton} to='/player/registration'>
            <span>Регистрация на игру</span>
            <img src={mainButton} className={s.button} />
          </NavLink>

            <div ref={tooltipRef} className={s.mainButton} onClick={handleUserCheck} >
              <Tooltip
                content={renderAuthButton}
                background='wheat'
                direction="left"
                isOpen={isAuthOpen}
                useHover={false}
                tipContentHover={false}
              >
                <span >Личный кабинет</span>
                <img src={mainButton} className={s.button} />
              </Tooltip>
            </div>

            <NavLink className={s.mainButton} to='/about'>
              <span>О мероприятии</span>
              <img src={mainButton} className={s.button} />
            </NavLink>

            <div className={s.social}>
              <SidePanel rulesDTO={rulesDTO} />
            </div>

            <NavLink style={{ alignSelf: 'end' }} to='/vk-policy'>Политика конфиденциальности</NavLink>
        </div>

        <div className={s.logo}>
          {renderLogo}
        </div>

        {renderVideos}
      </div>

      {isOpen && (
        <NavigationModal
          setIsOpen={setIsOpen}
          list={rules}
          title='Правила'
          link='/rules'
          rulesDTO={rulesDTO}
        />
      )}

      <Toaster
        position="bottom-left"
        reverseOrder={false}
      />
    </>
  )
}
