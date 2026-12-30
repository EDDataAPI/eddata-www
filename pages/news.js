import { useEffect, useContext, useState, Fragment } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import Image from 'next/image'
import Head from 'next/head'
import Layout from 'components/layout'
import { NavigationContext } from 'lib/context'
import { API_BASE_URL } from 'lib/consts'
import Markdown from 'react-markdown'

function News(_props) {
  const router = useRouter()
  const [, setNavigationPath] = useContext(NavigationContext)
  const [galnetNews, setGalnetNews] = useState()
  const [articleSlug, setArticleSlug] = useState()

  useEffect(() => {
    setNavigationPath([{ name: 'Galnet News', path: '/news' }])
    ;(async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/v2/news/galnet`)
        if (res.ok) {
          const data = await res.json()
          // Handle both direct array and {articles: []} formats
          const articles = Array.isArray(data) ? data : data.articles || []
          setGalnetNews(articles)
          console.warn('[NEWS] Loaded galnet articles:', articles.length)

          // If no articles, show a helpful message
          if (articles.length === 0) {
            console.warn('[NEWS] No galnet articles available from API')
          }
        } else {
          console.warn('[NEWS] Galnet API error:', res.status)
          setGalnetNews([]) // Set empty array on error
        }
      } catch (e) {
        console.error('[NEWS] Galnet fetch error:', e)
        setGalnetNews([]) // Set empty array on error
      }
    })()
  }, [])

  useEffect(() => {
    setArticleSlug(router?.query?.article ?? undefined)
  }, [router.query])

  return (
    <Layout
      title='EDData'
      description='EDData is companion software for the game Elite Dangerous'
    >
      <Head>
        <link rel='canonical' href='https://eddata.app/news' />
      </Head>
      <div className='fx__fade-in'>
        <div
          style={{
            left: '.5rem',
            right: '.5rem',
            marginLeft: 'auto',
            marginRight: 'auto',
            maxWidth: '60rem'
          }}
        >
          <div className='heading--with-underline'>
            <h2 className='text-uppercase'>Galnet News</h2>
          </div>
          {galnetNews === undefined && (
            <div
              className='home__news-article-body'
              style={{ marginBottom: '1rem', padding: '1rem' }}
            >
              <p className='muted text-center' style={{ fontSize: '0.9rem' }}>
                <i
                  className='icarus-terminal-info'
                  style={{ marginRight: '.5rem' }}
                />
                Loading Galnet news...
              </p>
            </div>
          )}
          {galnetNews && galnetNews.length > 0 ? (
            galnetNews.map((newsItem, i) => {
              const slug = newsItem.slug || newsItem.id || `article-${i}`
              const bodyText = (
                newsItem.text ||
                newsItem.content ||
                newsItem.body ||
                ''
              )
                .replaceAll('\r\n', '\n')
                .replaceAll('\n', '\n\n')
              const galnetHref = newsItem.slug
                ? `https://www.elitedangerous.com/news/galnet/${newsItem.slug}`
                : 'https://www.elitedangerous.com/news/galnet'

              return (
                <Fragment key={`galnet-news-item-${slug}`}>
                  {(articleSlug === undefined || articleSlug === slug) && (
                    <div
                      id={slug}
                      style={{
                        marginBottom: '2rem',
                        paddingBottom: '1rem',
                        borderBottom:
                          '.2rem dashed var(--color-primary-darkest)'
                      }}
                    >
                      <div className='home__news-article-body'>
                        {newsItem.image && (
                          <Image
                            src={newsItem.image}
                            width={800}
                            height={450}
                            alt={newsItem.title || 'News article headline'}
                            className='home__news-headline-image'
                            priority={i === 0}
                          />
                        )}
                        <div className='home__news-article-text scrollable'>
                          <h3 className='home__news-article-headline'>
                            {newsItem.title}
                          </h3>
                          <p className='muted text-uppercase'>
                            <a
                              target='_blank'
                              href={galnetHref}
                              rel='noreferrer'
                            >
                              Galnet{' '}
                              {(() => {
                                const raw =
                                  newsItem.date || newsItem.publishedAt || ''
                                if (!raw) {
                                  return ''
                                }
                                const dt = new Date(raw)
                                if (Number.isNaN(dt.getTime())) {
                                  return raw
                                }
                                const months = [
                                  'JAN',
                                  'FEB',
                                  'MAR',
                                  'APR',
                                  'MAY',
                                  'JUN',
                                  'JUL',
                                  'AUG',
                                  'SEP',
                                  'OCT',
                                  'NOV',
                                  'DEC'
                                ]
                                return `${String(dt.getUTCDate()).padStart(2, '0')} ${months[dt.getUTCMonth()]} ${dt.getUTCFullYear() + 1286}`
                              })()}{' '}
                            </a>
                          </p>
                          {bodyText && <Markdown>{bodyText}</Markdown>}
                        </div>
                      </div>
                    </div>
                  )}
                </Fragment>
              )
            })
          ) : galnetNews !== undefined ? (
            <div
              className='home__news-article-body'
              style={{ marginBottom: '2rem' }}
            >
              <div className='home__news-article-text scrollable'>
                <p
                  className='muted text-center'
                  style={{ padding: '2rem 1rem', color: '#ff9500' }}
                >
                  <i
                    className='icarus-terminal-alert'
                    style={{ marginRight: '.5rem' }}
                  />
                  Galnet news data is currently unavailable from the API. The
                  Elite Dangerous community data collection may be updating.
                </p>
                <div
                  className='text-center'
                  style={{
                    gap: '1rem',
                    display: 'flex',
                    justifyContent: 'center'
                  }}
                >
                  <button
                    onClick={() => window.location.reload()}
                    className='button'
                    style={{ marginRight: '1rem' }}
                  >
                    <i
                      className='icarus-terminal-refresh'
                      style={{ marginRight: '.5rem' }}
                    />
                    Refresh Page
                  </button>
                  <a
                    href='https://www.elitedangerous.com/news/galnet'
                    target='_blank'
                    rel='noreferrer'
                    className='button'
                  >
                    Visit Galnet Website
                  </a>
                </div>
              </div>
            </div>
          ) : (
            <div
              className='home__news-article-body'
              style={{ marginBottom: '2rem' }}
            >
              <div className='home__news-article-text scrollable'>
                <p className='text-center' style={{ padding: '2rem 1rem' }}>
                  <i
                    className='icarus-terminal-loader'
                    style={{ marginRight: '.5rem' }}
                  />
                  Loading Galnet news...
                </p>
              </div>
            </div>
          )}

          {articleSlug !== undefined && galnetNews !== undefined && (
            <div style={{ position: 'relative', top: '-2rem' }}>
              <div className='heading--with-underline'>
                <h3>More from Galnet</h3>
              </div>
              <ul style={{ margin: '1rem 0' }}>
                {galnetNews
                  .filter(a => (a.slug || a.id) !== articleSlug)
                  .map((nextNewsItem, j) => {
                    const nextSlug = nextNewsItem.slug || nextNewsItem.id || j
                    return (
                      <li
                        key={nextNewsItem.url || nextSlug}
                        className='text-uppercase'
                        style={{ marginTop: '.5rem' }}
                      >
                        <Link scroll={false} href={`/news?article=${nextSlug}`}>
                          {nextNewsItem.title}
                        </Link>
                      </li>
                    )
                  })}
              </ul>
            </div>
          )}

          <p className='text-center'>
            <Link
              className='button'
              style={{
                textAlign: 'center',
                display: 'inline-block',
                padding: '.5rem 2rem',
                fontSize: '1.25rem'
              }}
              href='/'
            >
              <i
                className='icon icarus-terminal-home'
                style={{
                  position: 'relative',
                  top: '-.1rem',
                  marginRight: '1rem'
                }}
              />
              Home
            </Link>
          </p>
        </div>
      </div>
    </Layout>
  )
}

export default News
