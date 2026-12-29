import { useCallback, useEffect, useState } from 'react';
import {
  AppRoute,
  CategoryId,
  ClassSectionTab,
  RevisionHubTab,
} from './types/curriculum';
import { LearningProvider } from './context/LearningContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { AllClassesPage } from './pages/AllClassesPage';
import { ClassDetailPage } from './pages/ClassDetailPage';
import { RevisionHubPage } from './pages/RevisionHubPage';
import { SearchPage } from './pages/SearchPage';

function parseHashToRoute(hash: string): AppRoute {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned) return { page: 'home' };

  const [pathPart, queryString] = cleaned.split('?');
  const segments = pathPart.split('/').filter(Boolean);
  const params = new URLSearchParams(queryString ?? '');

  switch (segments[0]) {
    case 'classes': {
      const cat = params.get('category') as CategoryId | 'all' | null;
      return { page: 'classes', category: cat ?? 'all' };
    }
    case 'class': {
      const classId = segments[1] || 'class-01';
      const section =
        (params.get('section') as ClassSectionTab | null) ?? 'overview';
      return { page: 'class-detail', classId, section };
    }
    case 'revision': {
      const tab =
        (params.get('tab') as RevisionHubTab | null) ?? 'quick-sheets';
      return { page: 'revision', tab };
    }
    case 'search': {
      const q = params.get('q') ?? '';
      return { page: 'search', initialQuery: q };
    }
    default:
      return { page: 'home' };
  }
}

function routeToHash(route: AppRoute): string {
  switch (route.page) {
    case 'home':
      return '#/';
    case 'classes':
      return route.category && route.category !== 'all'
        ? `#/classes?category=${route.category}`
        : '#/classes';
    case 'class-detail':
      return route.section && route.section !== 'overview'
        ? `#/class/${route.classId}?section=${route.section}`
        : `#/class/${route.classId}`;
    case 'revision':
      return route.tab && route.tab !== 'quick-sheets'
        ? `#/revision?tab=${route.tab}`
        : '#/revision';
    case 'search':
      return route.initialQuery
        ? `#/search?q=${encodeURIComponent(route.initialQuery)}`
        : '#/search';
  }
}

function AppShell() {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined'
      ? parseHashToRoute(window.location.hash)
      : { page: 'home' }
  );

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashToRoute(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = useCallback((nextRoute: AppRoute) => {
    const targetHash = routeToHash(nextRoute);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      setRoute(nextRoute);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <Layout route={route} onNavigate={handleNavigate}>
      {route.page === 'home' && <HomePage onNavigate={handleNavigate} />}
      {route.page === 'classes' && (
        <AllClassesPage
          key={route.category ?? 'all'}
          initialCategory={route.category}
          onNavigate={handleNavigate}
        />
      )}
      {route.page === 'class-detail' && (
        <ClassDetailPage
          classId={route.classId}
          initialSection={route.section}
          onNavigate={handleNavigate}
        />
      )}
      {route.page === 'revision' && (
        <RevisionHubPage
          key={route.tab ?? 'quick-sheets'}
          initialTab={route.tab}
          onNavigate={handleNavigate}
        />
      )}
      {route.page === 'search' && (
        <SearchPage
          initialQuery={route.initialQuery}
          onNavigate={handleNavigate}
        />
      )}
    </Layout>
  );
}

export default function App() {
  return (
    <LearningProvider>
      <AppShell />
    </LearningProvider>
  );
}
