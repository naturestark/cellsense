import { useEffect, useState } from 'react';
import type { SectionId } from '../types/cellsense';
import { isValidSectionId } from '../utils/navigation';

function readInitialSection(): SectionId {
  if (typeof window === 'undefined') return 'dashboard';
  const hash = window.location.hash.replace(/^#\/?/, '');
  return isValidSectionId(hash) ? hash : 'dashboard';
}

export function useNavigation() {
  const [activeSection, setActiveSection] = useState<SectionId>(readInitialSection);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const navigate = (id: SectionId) => {
    setActiveSection(id);
    setMobileMenuOpen(false);
    if (typeof window !== 'undefined' && window.location.hash !== `#${id}`) {
      window.history.replaceState(null, '', `#${id}`);
    }
  };

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace(/^#\/?/, '');
      if (isValidSectionId(hash)) {
        setActiveSection(hash);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return {
    activeSection,
    mobileMenuOpen,
    setMobileMenuOpen,
    navigate,
  };
}
