import { css, cx } from '@emotion/css';
import { PanelProps, SelectableValue } from '@grafana/data';
import { RefreshEvent } from '@grafana/runtime';
import { Select, useStyles2, useTheme2 } from '@grafana/ui';
import React, { useCallback, useEffect, useMemo, useState } from 'react';

import { TEST_IDS } from '../../constants';
import { useExternalResources, useStorage } from '../../hooks';
import { PanelOptions, RenderMode, ResourceType } from '../../types';
import { getFrame } from '../../utils';
import { Text } from '../Text';
import { getStyles } from './TextPanel.styles';

/**
 * Properties
 */
type Props = PanelProps<PanelOptions> & {
  /**
   * Size to content instead of the fixed panel height, provided by Grafana 13.3+
   *
   * @type {boolean}
   */
  fitContent?: boolean;
};

/**
 * Panel
 */
export const TextPanel: React.FC<Props> = ({
  options,
  data,
  width,
  height,
  timeRange,
  timeZone,
  eventBus,
  replaceVariables,
  renderCounter,
  fitContent = false,
}) => {
  /**
   * States
   */
  const [frameIndex, setFrameIndex] = useState(0);
  const [, setRenderCount] = useState(0);

  /**
   * Theme
   */
  const theme = useTheme2();

  /**
   * Local Storage Model
   */
  const { get: getPreferencesValue, update: savePreferencesValue } = useStorage();

  /**
   * Styles Scoped Vars
   */
  const stylesScopedVars = {
    theme: {
      value: theme,
    },
  };

  /**
   * Styles
   */
  const styles = useStyles2(getStyles);

  /**
   * Change Frame
   */
  const onChangeFrame = useCallback(
    (selectableValue: SelectableValue<string>) => {
      const index = data.series.findIndex((frame) => frame.refId === selectableValue.value);
      setFrameIndex(index);
    },
    [data.series]
  );

  /**
   * Frames
   */
  const selectableFrames = useMemo(
    () =>
      data.series.map((frame) => ({
        label: frame.name,
        value: frame.refId,
      })),
    [data.series]
  );

  /**
   * Selected Frame
   */
  const frame = useMemo(
    () => getFrame(options.renderMode, frameIndex, data.series),
    [data.series, frameIndex, options.renderMode]
  );

  /**
   * External Resources; use memo to prevent endless call to resources
   */
  const externalResources = useMemo(() => {
    return options.externalStyles.map((resource) => ({ ...resource, url: replaceVariables(resource.url) }));
  }, [options.externalStyles, replaceVariables]);

  /**
   * External Styles
   */
  useExternalResources({
    items: externalResources,
    type: ResourceType.STYLES,
  });

  /**
   * Re-render on dashboard refresh
   */
  useEffect(() => {
    /**
     * On Refresh
     */
    const subscriber = eventBus.getStream(RefreshEvent).subscribe(() => {
      setRenderCount((prev) => prev + 1);
    });

    return () => {
      subscriber.unsubscribe();
    };
  }, [eventBus]);

  /**
   * Return
   */
  return (
    <div
      className={cx(
        styles.root,
        css`
          width: ${width}px;
        `,
        fitContent
          ? styles.rootFit
          : css`
              height: ${height}px;
            `
      )}
      data-testid={TEST_IDS.panel.root}
    >
      <div
        className={cx(
          styles.root,
          css`
            ${options.styles ? replaceVariables(options.styles, stylesScopedVars) : ''}
          `,
          fitContent ? styles.contentFit : styles.content
        )}
      >
        <Text
          renderCounter={renderCounter}
          frame={frame}
          options={options}
          timeRange={timeRange}
          timeZone={timeZone}
          replaceVariables={replaceVariables}
          eventBus={eventBus}
          data={data}
          getUserPreference={getPreferencesValue}
          setUserPreference={savePreferencesValue}
        />
      </div>

      {options.renderMode !== RenderMode.DATA && data.series.length > 1 && (
        <div className={styles.frameSelect}>
          <Select
            onChange={onChangeFrame}
            value={frame?.refId}
            options={selectableFrames}
            data-testid={TEST_IDS.panel.fieldFrame}
          />
        </div>
      )}
    </div>
  );
};
