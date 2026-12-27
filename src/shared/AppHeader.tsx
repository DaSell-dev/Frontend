import { Link } from 'react-router'
import logoUrl from '../assets/logo.svg'
import './AppHeader.css'

/** 위 막대. 모바일은 로고만, PC는 디자인 P1·P2처럼 넓게 */
export function AppHeader({ hideOnMobile = false }: { hideOnMobile?: boolean }) {
  return (
    <header className={`app-header${hideOnMobile ? ' app-header--pc-only' : ''}`}>
      <Link to="/" className="app-header__logo">
        <img src={logoUrl} alt="DaSell" height={28} />
      </Link>
    </header>
  )
}
