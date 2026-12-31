import { useEffect, useContext } from 'react'
import { useRouter } from 'next/router'
import Head from 'next/head'
import Link from 'next/link'
import Layout from 'components/layout'
import { NavigationContext } from 'lib/context'
import { SIGN_IN_URL } from 'lib/consts'

const AuthErrorPage = () => {
  const router = useRouter()
  const [, setNavigationPath] = useContext(NavigationContext)

  const code = typeof router.query.code === 'string' ? router.query.code : ''
  const rawError =
    typeof router.query.error === 'string' ? router.query.error : ''

  const isMaintenance =
    code === 'maintenance' ||
    rawError.toLowerCase().includes('teapot') ||
    rawError.includes('418')

  useEffect(() => {
    setNavigationPath([
      { name: 'Home', path: '/', icon: 'icarus-terminal-home' },
      {
        name: isMaintenance ? 'Server Maintenance' : 'Authentication Error',
        path: '/auth/error',
        icon: 'icarus-terminal-alert'
      }
    ])
  }, [setNavigationPath, isMaintenance])

  return (
    <Layout
      title={
        isMaintenance
          ? 'Elite Dangerous Server Maintenance - EDData'
          : 'Authentication Error - EDData'
      }
    >
      <Head>
        <meta name='robots' content='noindex' />
      </Head>
      <div className='ed-page fx__fade-in scrollable'>
        <div className='ed-page__header'>
          <div className='heading--with-underline' style={{ marginBottom: 0 }}>
            <h1 className='heading--with-icon'>
              <i className='icon icarus-terminal-alert' />
              {isMaintenance
                ? 'Elite Dangerous Server Maintenance'
                : 'Authentication Error'}
            </h1>
          </div>
        </div>

        <div className='ed-panel'>
          <div className='ed-panel__header'>
            <h2 className='ed-panel__title'>
              {isMaintenance
                ? 'Frontier Companion API Temporarily Offline (HTTP 418)'
                : 'Sign-In Could Not Be Completed'}
            </h2>
            <span
              className={`ed-badge ${isMaintenance ? 'ed-badge--hotspot-high' : 'ed-badge--muted'}`}
            >
              {isMaintenance ? 'Weekly Tick' : 'Auth Error'}
            </span>
          </div>

          {isMaintenance ? (
            <>
              <p className='ed-card__body' style={{ marginBottom: '0.75rem' }}>
                Frontier Developments is currently performing scheduled{' '}
                <strong>Elite Dangerous server maintenance</strong> (typically
                Thursdays starting around <strong>07:00 UTC</strong> for 20–40
                minutes).
              </p>
              <p className='ed-card__body' style={{ marginBottom: '1.25rem' }}>
                During maintenance, the Frontier Companion API responds with{' '}
                <code className='ed-code'>HTTP 418</code> and Commander sign-in
                is temporarily unavailable. Please try again once the servers
                are back online.
              </p>
            </>
          ) : (
            <>
              <p className='ed-card__body' style={{ marginBottom: '0.75rem' }}>
                An error occurred while signing in with your Frontier
                Developments account.
              </p>
              {rawError && (
                <div className='ed-error' style={{ marginBottom: '1.25rem' }}>
                  {rawError}
                </div>
              )}
            </>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            <a href={SIGN_IN_URL} className='button'>
              Try Signing In Again
            </a>
            <Link href='/' className='button'>
              Return Home
            </Link>
            <Link href='/status' className='button'>
              System Status
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default AuthErrorPage
