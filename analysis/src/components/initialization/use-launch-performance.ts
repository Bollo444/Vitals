import { GlobalContext } from '@contexts/global';
import { useLogger } from '@hooks/useLogger';
import { useGoogleChrome } from '@vantage/core-hooks';
import { useMount } from 'ahooks';
import { isNil, omitBy, overSome } from 'es-toolkit/compat';
import { debounce } from 'es-toolkit/function';
import { isFunction } from 'es-toolkit/predicate';
import { useContext, useEffect } from 'react';

export const useLaunchPerformance = () => {
  const { info, rum } = useContext(GlobalContext);
  const { hw } = info;
  const { lighthouse, webvitals } = useGoogleChrome();
  const logger = useLogger();

  useMount(() => {
    rum.setGlobalContextProperty('machine', {
      cpu: hw.cpuInfo.name,
      gaming: false,
      memory:
        hw.memorys.reduce((sum, m) => sum + m.sizeInBytes, 0) / 1073741824,
      shell: Windows.ApplicationModel.Package.current.id.version,
      sku: hw.sku,
    });
    lighthouse.getPerformanceIndex().then((pi) => {
      sessionStorage.setItem('performanceIndex', String(pi));
      rum.setGlobalContextProperty('benchmark', {
        performanceIndex: pi,
        performanceIndexLevel: Math.floor(pi / 1000),
      });
    });
    webvitals.getMetrics().then((metrics) => {
      for (const name of metrics.keys()) {
        logger.info(`${name}: ${Math.round(metrics.get(name)!.value)}ms`);
      }

      let shellPerf: {
        CheckDependencyDuration?: number;
      } = {};
      try {
        shellPerf = JSON.parse(
          //@ts-expect-error GetExtraProperty is not available in the Shim typeing project yet
          window.VantageShellExtension?.GetExtraProperty('ShellPerformanceInfo')
        );
      } catch {
        // ignore
      }
      const navigationStartTime =
        VantageStub.navigationStartingTime - VantageStub.appStartTime;

      rum.setGlobalContextProperty('performance', {
        ...shellPerf,
        appStartup: Math.round(
          (metrics.get('LCP')?.value ?? 0) +
            navigationStartTime -
            (shellPerf.CheckDependencyDuration ?? 0)
        ),
        navigationStarts: Math.round(navigationStartTime),
      });
    });
  });

  useEffect(() => {
    const prune = (input: Screen | ScreenOrientation) =>
      omitBy(input, overSome([isNil, isFunction]));
    const reportScreen = () =>
      rum.setGlobalContextProperty('screen', {
        ...prune(window.screen),
        devicePixelRatio: window.devicePixelRatio,
        innerHeight: window.innerHeight,
        innerWidth: window.innerWidth,
        orientation: prune(window.screen.orientation),
      });
    reportScreen();

    const debouncedReportScreen = debounce(reportScreen, 1000);
    window.addEventListener('resize', debouncedReportScreen);
    return () => window.removeEventListener('resize', debouncedReportScreen);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
};
