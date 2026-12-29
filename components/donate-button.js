export default function DonateButton() {
  return (
    <div
      style={{
        position: 'fixed',
        bottom: '4.5rem',
        right: '1rem',
        zIndex: 45
      }}
    >
      <a
        href='https://donate.goover.dev'
        target='_blank'
        rel='noopener noreferrer'
        className='button'
        style={{
          padding: '0.4rem 0.9rem',
          fontSize: '0.8rem',
          fontWeight: 'bold',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.45rem',
          background: 'rgba(10, 6, 4, 0.88)',
          border: '1px solid var(--color-primary-5)',
          color: 'var(--color-primary-5)',
          boxShadow: '0 0 12px rgba(255, 113, 0, 0.25)',
          textDecoration: 'none'
        }}
        title='Support EDData at donate.goover.dev'
      >
        <i className='icarus-terminal-star' />
        <span>Donate</span>
      </a>
    </div>
  )
}
