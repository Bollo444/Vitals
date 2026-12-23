import { SubAppPage } from '@components/sub-app-page';
import { memo } from 'react';

import { useSubApps } from './use-sub-apps';

const SubAppsImp = () => {
  const { pageRefs, pages } = useSubApps();

  return (
    <>
      {pages.map((g) => (
        <SubAppPage
          apps={g.apps}
          key={g.name}
          name={g.name}
          ref={(el) => (pageRefs.current[g.name] = el)}
        ></SubAppPage>
      ))}
    </>
  );
};

export const SubApps = memo(SubAppsImp);
