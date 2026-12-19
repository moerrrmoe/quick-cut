import type { FC } from 'react'

interface AppHeaderProps {
  title: string
}

export const AppHeader: FC<AppHeaderProps> = ({ title }) => {
  return (
    <header className='app-header'>
      <div>
        <h2 className='app-title'>{title}</h2>
      </div>
    </header>
  )
}
