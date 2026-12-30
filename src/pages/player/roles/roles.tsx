import React from 'react';
import axios from 'axios';

import { Chapter } from '../../../components';
import { api } from '../../../api/request';
import { info } from '../../../api/user';
import {
  roleGrid,
  roleGridBuilding,
  roleGridBuildingSlots,
  roleGridIntendant,
  roleGridRegionals,
  roleGridRole,
  roleGridRoleSlots,
} from '../../../api/role-grid';
import { useAppSelector } from '../../../redux/hooks';
import { DifficultyMark } from './difficulty';
import {
  Difficulty,
  RegionalOption,
  RoleGrid,
  RoleGridBuilding,
  RoleGridRole,
  RoleGridSection,
} from './types';

import s from './roles.module.css';

const DIFFICULTY_OPTIONS: { value: Difficulty; label: string }[] = [
  { value: 'easy', label: 'Лёгкая' },
  { value: 'medium', label: 'Средняя' },
  { value: 'hard', label: 'Сложная' },
  { value: 'none', label: 'Нет' },
];

function errorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error) && typeof error.response?.data?.message === 'string') {
    return error.response.data.message;
  }

  return fallback;
}

function slotTone(occupied: number, limit: number): string {
  if (occupied >= limit) {
    return s.slotsFull;
  }

  if (occupied === 0) {
    return s.slotsEmpty;
  }

  return s.slotsPartial;
}

function SlotFields(props: {
  occupied: number,
  limit: number,
  editable: boolean,
  onSave: (occupied: number, limit: number) => void,
}): JSX.Element {
  const [occupied, setOccupied] = React.useState(String(props.occupied));
  const [limit, setLimit] = React.useState(String(props.limit));

  React.useEffect(() => {
    setOccupied(String(props.occupied));
    setLimit(String(props.limit));
  }, [props.occupied, props.limit]);

  if (!props.editable) {
    return <span className={`${s.slots} ${slotTone(props.occupied, props.limit)}`}>{props.occupied}/{props.limit}</span>;
  }

  const commit = (event: React.FocusEvent<HTMLInputElement>) => {
    const root = event.currentTarget.parentElement;
    const inputs = root ? root.querySelectorAll('input') : [];
    const nextOccupied = Number(inputs[0] instanceof HTMLInputElement ? inputs[0].value : occupied);
    const nextLimit = Number(inputs[1] instanceof HTMLInputElement ? inputs[1].value : limit);

    if (nextOccupied === props.occupied && nextLimit === props.limit) {
      return;
    }

    props.onSave(nextOccupied, nextLimit);
  };

  return (
    <span className={`${s.slotEdit} ${slotTone(props.occupied, props.limit)}`}>
      <input
        className={s.slotInput}
        type='number'
        min={0}
        value={occupied}
        aria-label='Занято'
        onChange={(event) => setOccupied(event.target.value)}
        onBlur={commit}
      />
      <span>/</span>
      <input
        className={s.slotInput}
        type='number'
        min={0}
        value={limit}
        aria-label='Лимит'
        onChange={(event) => setLimit(event.target.value)}
        onBlur={commit}
      />
    </span>
  );
}

export function RoleGridPage(): JSX.Element {
  const user = useAppSelector((state) => state.user.user);
  const [grid, setGrid] = React.useState<RoleGrid | null>(null);
  const [regionals, setRegionals] = React.useState<RegionalOption[]>([]);
  const [isAdmin, setIsAdmin] = React.useState(false);
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(true);

  const loadGrid = React.useCallback(async () => {
    const response = await axios.get<RoleGrid>(roleGrid);
    setGrid(response.data);
  }, []);

  React.useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        await loadGrid();

        if (!user?.id) {
          if (!cancelled) {
            setIsAdmin(false);
            setRegionals([]);
          }
          return;
        }

        const infoResponse = await api.get(info, { params: { vk_id: user.id }, optionalAuth: true });
        const admin = infoResponse.data.status === 'ADMIN';

        if (cancelled) {
          return;
        }

        setIsAdmin(admin);

        if (admin) {
          const regionalsResponse = await api.get<RegionalOption[]>(roleGridRegionals, {
            params: { vk_id: user.id },
          });
          if (!cancelled) {
            setRegionals(regionalsResponse.data);
          }
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(errorMessage(loadError, 'Не удалось загрузить сетку ролей'));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [loadGrid, user?.id]);

  const refresh = async () => {
    setError('');
    await loadGrid();
  };

  const saveRoleSlots = async (role: RoleGridRole, occupied: number, limit: number) => {
    if (!user?.id) {
      return;
    }

    try {
      await api.post(roleGridRoleSlots, {
        vk_id: user.id,
        id: role.id,
        occupied,
        limit,
      });
      await refresh();
    } catch (saveError) {
      setError(errorMessage(saveError, 'Не удалось сохранить места роли'));
      await loadGrid();
    }
  };

  const saveBuildingSlots = async (building: RoleGridBuilding, occupied: number, limit: number) => {
    if (!user?.id) {
      return;
    }

    try {
      await api.post(roleGridBuildingSlots, {
        vk_id: user.id,
        id: building.id,
        occupied,
        limit,
      });
      await refresh();
    } catch (saveError) {
      setError(errorMessage(saveError, 'Не удалось сохранить места строения'));
      await loadGrid();
    }
  };

  const assignIntendant = async (section: RoleGridSection, intendantVkId: string) => {
    if (!user?.id) {
      return;
    }

    try {
      await api.post(roleGridIntendant, {
        vk_id: user.id,
        section_id: section.id,
        intendant_vk_id: intendantVkId || null,
      });
      await refresh();
    } catch (saveError) {
      setError(errorMessage(saveError, 'Не удалось назначить интенданта'));
    }
  };

  const removeRole = async (role: RoleGridRole) => {
    if (!user?.id || !window.confirm(`Удалить роль «${role.name}»?`)) {
      return;
    }

    try {
      await api.delete(roleGridRole, { data: { vk_id: user.id, id: role.id } });
      await refresh();
    } catch (saveError) {
      setError(errorMessage(saveError, 'Не удалось удалить роль'));
    }
  };

  const removeBuilding = async (building: RoleGridBuilding) => {
    if (!user?.id || !window.confirm(`Удалить строение «${building.name}»?`)) {
      return;
    }

    try {
      await api.delete(roleGridBuilding, { data: { vk_id: user.id, id: building.id } });
      await refresh();
    } catch (saveError) {
      setError(errorMessage(saveError, 'Не удалось удалить строение'));
    }
  };

  const addRole = async (section: RoleGridSection, form: HTMLFormElement) => {
    if (!user?.id) {
      return;
    }

    const data = new FormData(form);

    try {
      await api.post(roleGridRole, {
        vk_id: user.id,
        section_id: section.id,
        name: String(data.get('name') || ''),
        combat: String(data.get('combat') || ''),
        social: String(data.get('social') || ''),
        intrigue: String(data.get('intrigue') || ''),
        occupied: Number(data.get('occupied')),
        limit: Number(data.get('limit')),
      });
      form.reset();
      await refresh();
    } catch (saveError) {
      setError(errorMessage(saveError, 'Не удалось добавить роль'));
    }
  };

  const addBuilding = async (section: RoleGridSection, form: HTMLFormElement) => {
    if (!user?.id) {
      return;
    }

    const data = new FormData(form);

    try {
      await api.post(roleGridBuilding, {
        vk_id: user.id,
        section_id: section.id,
        name: String(data.get('name') || ''),
        occupied: Number(data.get('occupied')),
        limit: Number(data.get('limit')),
      });
      form.reset();
      await refresh();
    } catch (saveError) {
      setError(errorMessage(saveError, 'Не удалось добавить строение'));
    }
  };

  const streets = grid?.sections.filter((section) => section.kind !== 'band') || [];
  const bands = grid?.sections.filter((section) => section.kind === 'band') || [];

  const renderSection = (section: RoleGridSection) => (
    <section className={s.card} key={section.id}>
      <h2 className={s.sectionTitle}>{section.title}</h2>
      {section.description && <p className={s.description}>{section.description}</p>}
      {section.details && <p className={s.details}>{section.details}</p>}
      {section.mechanics && <p className={s.mechanics}>{section.mechanics}</p>}

      <div className={s.intendant}>
        <span>{section.intendantLabel}</span>
        {isAdmin ? (
          <select
            className={s.select}
            value={section.intendant?.vkId || ''}
            aria-label={section.intendantLabel}
            onChange={(event) => assignIntendant(section, event.target.value)}
          >
            <option value=''>Не назначен</option>
            {section.intendant && !regionals.some((item) => item.vkId === section.intendant?.vkId) && (
              <option value={section.intendant.vkId}>{section.intendant.name}</option>
            )}
            {regionals.map((regional) => (
              <option key={regional.vkId} value={regional.vkId}>{regional.name}</option>
            ))}
          </select>
        ) : (
          <strong>{section.intendant?.name || 'Не назначен'}</strong>
        )}
      </div>

      <div className={section.hasBuildings ? s.columns : s.columnsSingle}>
        <div className={s.column}>
          <h3>Роли</h3>
          <div className={s.tableWrap}>
            <table className={`${s.table} ${s.rolesTable}`}>
              <thead>
                <tr>
                  <th>Роль</th>
                  <th>Прогноз сложности</th>
                  <th className={s.slotsCell}>Занято/лимит</th>
                  {isAdmin && <th />}
                </tr>
              </thead>
              <tbody>
                {section.roles.map((role) => (
                  <tr key={role.id}>
                    <td>{role.name}</td>
                    <td>
                      <div className={s.marks}>
                        <DifficultyMark kind='Боевка' value={role.combat} />
                        <DifficultyMark kind='Социалка' value={role.social} />
                        <DifficultyMark kind='Антураж' value={role.intrigue} />
                      </div>
                    </td>
                    <td className={s.slotsCell}>
                      <SlotFields
                        occupied={role.occupied}
                        limit={role.limit}
                        editable={isAdmin}
                        onSave={(occupied, limit) => saveRoleSlots(role, occupied, limit)}
                      />
                    </td>
                    {isAdmin && (
                      <td>
                        <button type='button' className={s.deleteButton} onClick={() => removeRole(role)}>
                          Удалить
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {isAdmin && (
            <form
              className={s.addForm}
              onSubmit={(event) => {
                event.preventDefault();
                addRole(section, event.currentTarget);
              }}
            >
              <input name='name' placeholder='Новая роль' required maxLength={120} />
              <select name='combat' defaultValue='none' aria-label='Боевка'>
                {DIFFICULTY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>Боевка: {option.label}</option>
                ))}
              </select>
              <select name='social' defaultValue='none' aria-label='Социалка'>
                {DIFFICULTY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>Социалка: {option.label}</option>
                ))}
              </select>
              <select name='intrigue' defaultValue='none' aria-label='Антураж'>
                {DIFFICULTY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>Антураж: {option.label}</option>
                ))}
              </select>
              <input name='occupied' type='number' min={0} defaultValue={0} aria-label='Занято' />
              <input name='limit' type='number' min={0} defaultValue={1} aria-label='Лимит' />
              <button type='submit'>Добавить роль</button>
            </form>
          )}
        </div>

        {section.hasBuildings && (
          <div className={s.column}>
            <h3>Строения</h3>
            <div className={s.tableWrap}>
              <table className={s.table}>
                <thead>
                  <tr>
                    <th>Строение</th>
                    <th className={s.slotsCell}>Занято/лимит</th>
                    {isAdmin && <th />}
                  </tr>
                </thead>
                <tbody>
                  {section.buildings.map((building) => (
                    <tr key={building.id}>
                      <td>{building.name}</td>
                      <td className={s.slotsCell}>
                        <SlotFields
                          occupied={building.occupied}
                          limit={building.limit}
                          editable={isAdmin}
                          onSave={(occupied, limit) => saveBuildingSlots(building, occupied, limit)}
                        />
                      </td>
                      {isAdmin && (
                        <td>
                          <button type='button' className={s.deleteButton} onClick={() => removeBuilding(building)}>
                            Удалить
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {isAdmin && (
              <form
                className={s.addForm}
                onSubmit={(event) => {
                  event.preventDefault();
                  addBuilding(section, event.currentTarget);
                }}
              >
                <input name='name' placeholder='Новое строение' required maxLength={120} />
                <input name='occupied' type='number' min={0} defaultValue={0} aria-label='Занято' />
                <input name='limit' type='number' min={0} defaultValue={1} aria-label='Лимит' />
                <button type='submit'>Добавить строение</button>
              </form>
            )}
          </div>
        )}
      </div>
    </section>
  );

  return (
    <div className={s.container}>
      <Chapter chapter='СЕТКА РОЛЕЙ' />
      {loading && <p>Загрузка</p>}
      {error && <p className={s.error}>{error}</p>}
      {grid && (
        <>
          <p className={s.intro}>{grid.intro}</p>
          <h2 className={s.city}>{grid.cityTitle}</h2>
          {isAdmin && <p className={s.adminNote}>Режим администратора: можно менять роли, строения, места и интенданта.</p>}
          {streets.map(renderSection)}
          {bands.length > 0 && (
            <>
              <h2 className={s.city}>{grid.bandsTitle}</h2>
              <p className={s.intro}>{grid.bandsIntro}</p>
              {bands.map(renderSection)}
            </>
          )}
        </>
      )}
    </div>
  );
}
