import { withFeatureClick } from '@components/app-event';
import {
  withContentClick,
  withOnChangeClick,
} from '@components/app-event/click';
import { Accordion as MuiAccordion, Button as MuiButton, CardActionArea as MuiCardActionArea, Link as MuiLink, MenuItem as MuiMenuItem, Radio as MuiRadio, Switch as MuiSwitch, Tab as MuiTab } from '@vantage/ampersand-ui';
import MuiListItemButton from '@vantage/ampersand-ui/ListItemButton';

import { ExternalLink as _ExternalLink } from './external-link/external-link';
import { InternalLink as _InternalLink } from './internal-link/internal-link';
import { WidgetLoadingButton } from './loading-button/loading-button';
export { Alert } from './alert/alert';
export { WidgetButton as Button } from './button/button';
export { WidgetLink as CakeLink } from './cake-link/cake-link';
export { DialogHeader } from './dialog/dialog-header';
export { WidgetIconButton as IconButton } from './icon-button/icon-button';
export { PaginatedTextViewer } from './paginated-text-viewer/paginated-text-viewer';

export const MenuItem = withFeatureClick(MuiMenuItem);
export const ContentButton = withContentClick(MuiButton);
export const ListItemButton = withFeatureClick(MuiListItemButton);
export const LoadingButton = withFeatureClick(WidgetLoadingButton);
export const Switch = withFeatureClick(MuiSwitch);
export const Radio = withFeatureClick(MuiRadio);
export const Accordion = withOnChangeClick(MuiAccordion);
export const Tab = withFeatureClick(MuiTab);
export const CardActionArea = withFeatureClick(MuiCardActionArea);
export const Link = withFeatureClick(MuiLink);
export const ExternalLink = withFeatureClick(_ExternalLink);
export const InternalLink = withFeatureClick(_InternalLink);
export { InteractiveAwayListener } from './interactive-away-listener/interactive-away-listener';
export { WidgetTooltip as Tooltip } from './tooltip';
