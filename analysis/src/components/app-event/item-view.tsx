import { forwardRef, PropsWithoutRef } from 'react';

const Pile: React.FC<{
  useAnyHook: () => void;
}> = ({ useAnyHook }) => {
  useAnyHook();
  return <></>;
};

export const withItemView = <P,>(
  Component: React.FC<PropsWithoutRef<P>>,
  config: Partial<{
    usePre?: () => unknown;
    usePost?: () => unknown;
  }>
) =>
  forwardRef<React.FC<P>, P>((props, ref) => {
    return (
      <>
        {config.usePre && <Pile useAnyHook={config.usePre} />}
        <Component {...props} ref={ref} />
        {config.usePost && <Pile useAnyHook={config.usePost} />}
      </>
    );
  });
