import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarClock,
  Building2,
  Home,
  Clock,
  KeyRound
} from 'lucide-react';
import { useData } from '../../context/DataContext';

export function AdminSidebar() {
  const { pathname } = useLocation();
  const { citas, departamentos } = useData();

  const citasEnCurso = citas.filter((c) => c.estado === 'en_curso').length;
  const disponibles = departamentos.filter((d) => d.disponibilidad === 'disponible').length;

  const groups = [
    {
      title: 'GESTIÓN DIARIA',
      items: [
        { to: '/admin/resumen', label: 'Resumen general', icon: LayoutDashboard },
        { to: '/admin/citas', label: 'Citas en curso', icon: CalendarClock, badge: citasEnCurso }
      ]
    },
    {
      title: 'INMUEBLES Y FOTOS',
      items: [
        { to: '/admin/departamentos', label: 'Pisos y departamentos', icon: Building2, badge: disponibles, badgeLight: true },
        { to: '/admin/propiedad', label: 'Datos y fotos de la casa', icon: Home }
      ]
    },
    {
      title: 'CONFIGURACIÓN',
      items: [
        { to: '/admin/horarios', label: 'Horarios de atención', icon: Clock },
        { to: '/admin/cuenta', label: 'Mi cuenta admin', icon: KeyRound }
      ]
    }
  ];

  return (
    <aside
      style={{
        width: '268px',
        minWidth: '268px',
        backgroundColor: '#0B1526',
        color: '#DCE4EE',
        borderRight: '1px solid #1E3352',
        padding: '22px 14px',
        display: 'flex',
        flexDirection: 'column',
        gap: '22px'
      }}
    >
      {groups.map((group) => (
        <div key={group.title}>
          <div
            style={{
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '0.9px',
              color: '#D4B26E',
              padding: '0 12px',
              marginBottom: '8px'
            }}
          >
            {group.title}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.to || pathname.startsWith(`${item.to}/`);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    backgroundColor: active ? '#1E6082' : 'transparent',
                    borderLeft: active ? '3px solid #BA9245' : '3px solid transparent',
                    color: active ? '#FFFFFF' : '#CBD5E1',
                    fontSize: '14px',
                    fontWeight: active ? 600 : 500,
                    transition: 'all 0.15s ease'
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Icon size={17} />
                    {item.label}
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      style={{
                        minWidth: '22px',
                        height: '22px',
                        padding: '0 7px',
                        borderRadius: '999px',
                        fontSize: '12px',
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: active
                          ? '#FFFFFF'
                          : item.badgeLight
                          ? '#1E3352'
                          : '#BA9245',
                        color: active ? '#16325B' : '#FFFFFF'
                      }}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </aside>
  );
}
