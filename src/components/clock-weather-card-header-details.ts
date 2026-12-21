import '@/components/clock-weather-card-header-details-row'

import { consume } from '@lit/context'
import type { PropertyValues, TemplateResult } from 'lit'
import { html } from 'lit'
import { property, state } from 'lit/decorators.js'
import type { DateTime } from 'luxon'

import AbstractClockWeatherCardComponent from '@/components/abstract-clock-weather-card-components'
import { configContext } from '@/context'
import type { ResolvedConfig, RowConfig } from '@/types'
import { DEFAULT_ROWS } from '@/utils/config'
import { customElement } from '@/utils/custom-element'
import { rowsByColumn } from '@/utils/header-rows'

@customElement('clock-weather-card-header-details')
class ClockWeatherCardHeaderDetails extends AbstractClockWeatherCardComponent {
  @consume({ context: configContext, subscribe: true }) @state() private config!: ResolvedConfig
  @property({ attribute: false }) public currentDate!: DateTime

  public willUpdate(changed: PropertyValues): void {
    if (changed.has('config')) this.toggleAttribute('columns', rowsByColumn(this.config.header.rows).length > 1)
  }

  public render (): TemplateResult {
    const columns = rowsByColumn(this.config.header.rows)
    return columns.length > 1
      ? html`${columns.map(rows => html`<div class="column">${this._renderRows(rows)}</div>`)}`
      : this._renderRows(this.config.header.rows)
  }

  private _renderRows(rows: RowConfig[]): TemplateResult {
    return html`${rows
      .map(rowConfig => html`
        <clock-weather-card-header-details-row
          style="font-size: ${rowConfig.font_size ?? ''}; justify-content: ${rowConfig.alignment ?? ''}"
          ?default-rows=${this.config.header.rows === DEFAULT_ROWS}
          .rowConfig=${rowConfig}
          .currentDate=${this.currentDate}
        ></clock-weather-card-header-details-row>
      `)}`
  }
}

export default ClockWeatherCardHeaderDetails
