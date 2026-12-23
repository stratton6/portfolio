import { Component } from 'react'

// If WebGL is unavailable or the scene throws, keep the site running without it.
export default class SafeScene extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onFail?.()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
