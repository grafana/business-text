import { css } from '@emotion/css';
import { GrafanaTheme2 } from '@grafana/data';

/**
 * Styles
 */
export const getStyles = (theme: GrafanaTheme2) => {
  return {
    root: css`
      display: flex;
      flex-direction: column;
    `,
    /**
     * Fit content: no fixed height, so the content defines the panel height
     */
    rootFit: css`
      height: auto;
    `,
    content: css`
      flex-grow: 1;
      overflow: auto;
    `,
    contentFit: css`
      height: auto;
    `,
    frameSelect: css`
      padding: ${theme.spacing(1)};
    `,
  };
};
