/**
 * Colour presets for <DepthCarousel />.
 *
 * The carousel is meant to float over a picture or a gradient — the frosted
 * edges only have something to blur when there is detail behind them. A
 * preset is that backdrop plus the tone a card shows while its image loads.
 */
export const presets = {
  dusk: {
    background:
      'linear-gradient(180deg, #0d2a52 0%, #3a5b8c 38%, #c9b3a6 64%, #f0a25b 74%, #3b3a3c 86%, #141414 100%)',
    card: '#1d2330',
    focus: 'rgba(255, 255, 255, 0.7)',
  },
  studio: {
    background: 'radial-gradient(120% 90% at 50% 40%, #ffffff 0%, #e9e9ec 60%, #d6d7dc 100%)',
    card: '#d9d9de',
    focus: 'rgba(20, 20, 20, 0.5)',
  },
  night: {
    background: 'radial-gradient(120% 90% at 50% 30%, #1f2330 0%, #0d0f15 60%, #06070a 100%)',
    card: '#1a1d26',
    focus: 'rgba(255, 255, 255, 0.6)',
  },
}

export default presets
