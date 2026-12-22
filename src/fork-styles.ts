import { css } from 'lit'

// Styles of this fork's features, kept apart from upstream's styles.ts so merges from upstream don't conflict.
// Applied after styles.ts. Every rule here is more specific than any upstream rule it overrides.
export default css`
  /* Rows in several columns (row option "column") take all the width next to the icon, the columns spread across it. */
  clock-weather-card-header[columns] {
    grid-template-columns: auto minmax(0, 1fr);
  }

  clock-weather-card-header-details[columns] {
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    justify-self: stretch;
  }

  clock-weather-card-header-details > .column {
    display: flex;
    flex-direction: column;
    row-gap: 2px;
    min-width: 0;
  }

  clock-weather-card-header-details > .column + .column {
    margin-inline-start: 16px;
  }

  /* Sized by the row's font, so a large temperature gets a large thermometer. */
  clock-weather-card-temperature-trend-segment {
    display: flex;
    flex-shrink: 0;
  }

  clock-weather-card-temperature-trend-segment img {
    display: block;
    width: 1em;
    height: 1em;
  }

  /* hide_dividers */
  ha-card.no-dividers clock-weather-card-divider {
    display: none !important;
  }

  .card-content > clock-weather-card-divider:first-child {
    display: none;
  }

  /* sections.forecast_chart.beside_list: the chart fills the width right of the list, wrapping below it on narrow cards. */
  .forecast-beside {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 12px;
  }

  .forecast-beside > clock-weather-card-forecast-list {
    flex: 0 0 auto;
  }

  .forecast-beside > clock-weather-card-forecast-chart {
    flex: 1 1 16rem;
    --cwc-chart-height: 100%;
  }

  /* One divider spans both. */
  .forecast-beside clock-weather-card-divider {
    display: none;
  }

  /* sections.forecast_list.hide_bar: label, icon and "low / high". */
  clock-weather-card-forecast-list .rows--no-bar {
    grid-template-columns: max-content var(--_icon-size) max-content;
  }

  clock-weather-card-forecast-list-item .temperatures {
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  clock-weather-card-forecast-list .skeleton--temperatures {
    width: 4em;
    height: 1em;
  }

  /* Monochrome: an outlined bar on an invisible track. */
  clock-weather-card-forecast-list-item .bar-track.bar-track--monochrome {
    background-color: transparent;
    box-shadow: none;
  }

  clock-weather-card-forecast-list-item .bar-track--monochrome .bar-fill {
    background: var(--card-background-color, var(--ha-card-background, #fff));
    border: 2px solid var(--primary-text-color, currentColor);
    box-sizing: border-box;
  }

  clock-weather-card-forecast-chart {
    display: block;
  }

  /* Text sizes are in em so sections.forecast_chart.font_size scales them, along with the space they take. */
  clock-weather-card-forecast-chart .chart {
    display: flex;
    font-size: 1rem;
    height: var(--cwc-chart-height, 10rem);
    min-height: 6rem;
  }

  clock-weather-card-forecast-chart .column {
    flex: 1 1 0;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  clock-weather-card-forecast-chart .column + .column {
    margin-inline-start: 0.35rem;
  }

  clock-weather-card-forecast-chart .plot {
    flex: 1 1 0;
    min-height: 0;
    width: 100%;
    display: flex;
    align-items: flex-end;
    justify-content: center;
  }

  clock-weather-card-forecast-chart .bar {
    position: relative;
    width: 72%;
    min-height: 0.9em;
    border-radius: 0.35rem 0.35rem 0.2rem 0.2rem;
  }

  clock-weather-card-forecast-chart .column--current .bar {
    opacity: 0.85;
  }

  /* The temperature sits inside the top of its column. */
  clock-weather-card-forecast-chart .temperature {
    position: absolute;
    top: 0.35em;
    left: 50%;
    transform: translateX(-50%);
    font-size: 0.8em;
    line-height: 1;
    white-space: nowrap;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.35);
  }

  clock-weather-card-forecast-chart .time {
    margin-top: 0.15rem;
    font-size: 0.8em;
    line-height: 1.125em;
    height: 1.125em;
    white-space: nowrap;
  }

  clock-weather-card-forecast-chart .skeleton--bar {
    width: 72%;
    height: 50%;
    border-radius: 0.35rem;
  }

  clock-weather-card-forecast-chart .skeleton--time {
    width: 1em;
    height: 0.8em;
    margin-top: 0.15rem;
  }
`
