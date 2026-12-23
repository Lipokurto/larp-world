// eslint-disable jsx-a11y/anchor-is-valid
import React from 'react';
import { NavigateFunction, NavLink, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import Tooltip from 'react-tooltip-lite';

import { SubMenu } from './sub-menu';
import { Logo } from '../../components/logo';
import { Navigation } from '../../components';

import commonPdfIcon from './../../assets/icons/social/commonPdfIcon.png';
import battlePdfIcon from './../../assets/icons/social/battlePdfIcon.png';
import votePdfIcon from './../../assets/icons/social/votePdfIcon.png';
import mainButton from '../../assets/background/d4-menu-plate.svg';
import registerButton from '../../assets/background/d4-register-plate.svg';
import { RulesPanel } from './rules-panel';

import vkImage from '../../assets/icons/social/vk.png';
import { getRules, getVideos } from '../../api/materials';
import { SidePanel } from './side-panel';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { loginFailure, loginStart, loginSuccess } from '../../redux/user-slice';
import { Link, Rules } from './type';
import { getAuthUrl } from '../user/utils/auth-utils';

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
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', color: '#f0ddb0' }}>
        <div style={{ fontSize: '15px' }}>Авторизация</div>
        <div style={{ marginBottom: 10, fontSize: '15px' }}>через ВК</div>
        <img ref={imgRef} src={vkImage} width={50} onClick={handleLogin} />
      </div>
    )
  }, [imgRef]);

  return (
    <>
      <div className={s.container} style={{ opacity: isAuthOpen ? 0.8 : 1 }}>
        <div className={s.hero}>
          <div className={s.frame} aria-hidden="true">
            <span className={`${s.corner} ${s.tl}`} />
            <span className={`${s.corner} ${s.tr}`} />
            <span className={`${s.corner} ${s.bl}`} />
            <span className={`${s.corner} ${s.br}`} />
          </div>

          <div className={s.navigation}>
            <Navigation />
          </div>

          <div className={s.logo}>
            <Logo />
          </div>

          <div className={s.buttons}>
            <NavLink className={`${s.mainButton} ${s.registerButton}`} to='/player/registration'>
              <span>Регистрация на игру</span>
              <img src={registerButton} className={s.button} alt="" />
            </NavLink>

            <div className={s.menuRow}>
              <div ref={tooltipRef} className={s.mainButton} onClick={handleUserCheck} >
                <img src={mainButton} className={s.button} alt="" />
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

              <RulesPanel rulesDTO={rulesDTO} />

              <NavLink className={s.mainButton} to='/about'>
                <span>О мероприятии</span>
                <img src={mainButton} className={s.button} alt="" />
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

      <Toaster
        position="bottom-left"
        reverseOrder={false}
      />
    </>
  )
}
