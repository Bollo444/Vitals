import { AppEventContext } from '@contexts/app-event';
import { GlobalContext } from '@contexts/global';
import { usePartsCapability } from '@guards/use-parts-capability';
import { useNavigate } from '@hooks/useNavigate';
import {
  ChatBubbleOutlined,
  DeveloperBoardOutlined,
  ForumOutlined,
  LocalActivityOutlined,
  MenuBookOutlined,
  SupportAgentOutlined,
} from '@mui/icons-material';
import { SvgIconTypeMap } from '@vantage/ampersand-ui';
import { OverridableComponent } from '@vantage/ampersand-ui/OverridableComponent';
import { unstable_useControlled as useControlled } from '@mui/utils';
import { useCreation, useUpdateEffect } from 'ahooks';
import { ceil, chunk, indexOf, min, split } from 'es-toolkit/compat';
import { isString, isUndefined } from 'es-toolkit/predicate';
import { useContext, useEffect, useRef, useState } from 'react';

import {
  useItemLoadStatus,
  useSendAppEvent,
} from '../app-event/use-send-app-event';
export interface SupportProps {
  action?: () => void;
  desc: string;
  icon?: OverridableComponent<SvgIconTypeMap<object, 'svg'>> & {
    muiName: string;
  };
  id: string;
  label: string;
}

export const useSupportCard = (ownerState?: HomeCardOwnerState) => {
  const navigate = useNavigate();
  const { hyp, info } = useContext(GlobalContext);
  const { hw } = info;
  const send = useSendAppEvent();
  const telemetryContext = useContext(AppEventContext);
  const slideItemsRef = useRef<Record<string, HTMLDivElement | null>>({});
  const pageNumRef = useRef<2 | 4>();
  const [items, setItems] = useState<SupportProps[][]>([]);

  const [page, setPageState] = useControlled({
    controlled: undefined,
    default: 1,
    name: 'SupportCardPagination',
    state: 'page',
  });

  const { partsSupportAvailable } = usePartsCapability();
  const supportCardUserGuideAccess = hyp.DashboardSupportCardUserGuideFeature;

  const sendMetrics = (id: string) => {
    send({
      payload: {
        n: `support-${id}Item`,
        parent: telemetryContext.parent,
      },
      type: 'feature-click',
    });
  };

  const keyDownHandler = (event: React.KeyboardEvent, items: SupportProps) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
    }
    if (event.key === 'Enter') {
      items.action?.();
    }
  };

  const supports = useCreation(() => {
    const userGuideItem = {
      action: () => {
        sendMetrics('userGuide');
        navigate('/support/support-services', {
          state: { search: '?action=userguide&source=dashboard' },
        });
      },
      desc: 'Quickly understand your device',
      icon: MenuBookOutlined,
      id: 'userGuide',
      label: 'support.userGuide',
    };

    const items = (
      hw.isArm
        ? [
            {
              action: () => {
                sendMetrics('contactUsArm');
                window.open(
                  `https://support.lenovo.com/contactus?serialnumber=${hw.serialnumber}`,
                  '_blank',
                  'noopener noreferrer'
                );
              },
              desc: 'Various support approaches',
              icon: SupportAgentOutlined,
              id: 'contactUsArm',
              label: 'support.contactUs',
            },
            supportCardUserGuideAccess && userGuideItem,
          ]
        : [
            {
              action: () => {
                sendMetrics('troubleshootDiagnose');
                navigate('/support/support-services', {
                  state: { search: '?action=troubleshootdiagnose' },
                });
              },
              desc: 'Diverse problem-solving and troubleshooting tools',
              icon: ChatBubbleOutlined,
              id: 'troubleshootDiagnose',
              label: 'support.troubleshootDiagnose',
            },
            {
              action: () => {
                sendMetrics('howTos');
                navigate('/support/support-services', {
                  state: { search: '?action=howto' },
                });
              },
              desc: 'Articles and videos of the knowledge base',
              icon: ForumOutlined,
              id: 'howTos',
              label: 'support.howTos',
            },
            {
              action: () => {
                sendMetrics('serviceRequest');
                navigate('/support/support-services', {
                  state: { search: '?action=servicerequest' },
                });
              },
              desc: 'Submit support requests',
              icon: LocalActivityOutlined,
              id: 'serviceRequest',
              label: 'support.serviceRequest',
            },
            {
              action: () => {
                sendMetrics('contactUs');
                navigate('/support/support-services', {
                  state: { search: '?action=contactus&source=dashboard' },
                });
              },
              desc: 'Various support approaches',
              icon: SupportAgentOutlined,
              id: 'contactUs',
              label: 'support.contactUs',
            },
            partsSupportAvailable && {
              action: () => {
                sendMetrics('partsSupport');
                navigate('/support/parts-support');
              },
              desc: ' Find compatible Lenovo parts',
              icon: DeveloperBoardOutlined,
              id: 'partsSupport',
              label: 'menu.partsSupport',
            },
            supportCardUserGuideAccess && userGuideItem,
          ]
    ).filter(Boolean) as SupportProps[];

    // sort items
    let orders: string[] = [];
    if (isString(hyp.DashboardSupportCardOrder)) {
      orders = split(hyp.DashboardSupportCardOrder.toLowerCase(), '_');
    }

    if (orders.length) {
      items.sort((a, b) => {
        const indexA = indexOf(orders, a.id?.toLowerCase());
        const indexB = indexOf(orders, b.id?.toLowerCase());

        if (indexA === -1 && indexB === -1) return 0;
        else if (indexA === -1) return 1;
        else if (indexB === -1) return -1;
        return indexA - indexB;
      });
    }

    return items;
  }, []);

  useEffect(() => {
    if (isUndefined(ownerState)) {
      setItems(chunk(supports, 4));
      return;
    }
    const { size } = ownerState;
    const chunkSize = size === 'small' ? 2 : 4;
    if (pageNumRef.current !== chunkSize) {
      const remainder = supports.length % chunkSize;
      let emptyItems: SupportProps[] = [];
      if (remainder > 0) {
        emptyItems = Array.from({ length: chunkSize - remainder }, (_, i) => ({
          desc: '',
          id: `support-item-empty-${i}`,
          label: '',
        }));
      }
      setItems(chunk([...supports, ...emptyItems], chunkSize));
      if (pageNumRef.current && page > 1) {
        setPageState(
          min([
            ceil((pageNumRef.current * page) / chunkSize),
            ceil(supports.length / chunkSize),
          ])!
        );
      }
      pageNumRef.current = chunkSize;
    }
  }, [ownerState, page, setPageState, supports]);

  const contextMenuItems = [
    {
      action: () => {
        navigate('/support/support-services');
      },
      id: 'supportContextMenu-getSupport',
      label: 'support.title',
      metrics: { name: 'Support.GetSupport' },
    },
  ];

  useItemLoadStatus('f', 'SupportCard', {});

  const handleClick = (_: React.ChangeEvent<unknown>, value: number) => {
    setPageState(value);
  };

  useUpdateEffect(() => {
    slideItemsRef.current[`${page - 1}-0`]?.focus();
  }, [page]);

  return {
    contextMenuItems,
    handleClick,
    keyDownHandler,
    page,
    slideItemsRef,
    supports: items,
  };
};
