import React, { Component } from "react";
import { KatchaWidget } from "./lib/index";

class App extends Component {
  constructor() {
    super();
    this.katchaRef = React.createRef();
  }
  getToken(token) {
  }
  checkCallback(e) {
  }
  scriptFailedCallback(){
    console.log("failed");
  }
  render() {
    return (
      <div>
        <KatchaWidget
          ref={this.katchaRef}
          site-key="4pmvo77wq2"
          callback={this.getToken}
          // reset_callback={this.checkCallback}
          rendered_callback = {this.checkCallback}
          expired_callback = {this.checkCallback}
          script_loading_failed_callback = {this.scriptFailedCallback}
          theme="dark" //it's not required. Default is light
          lang="fa" //it's not required. Default is fa
          color="pink"
        />
      </div>
    );
  }
}

export default App;
