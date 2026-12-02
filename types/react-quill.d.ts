declare module "react-quill" {
  import * as React from "react";

  export interface ReactQuillProps {
    value?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
    modules?: Record<string, unknown>;
    theme?: string;
    className?: string;
    placeholder?: string;
    readOnly?: boolean;
  }

  export default class ReactQuill extends React.Component<ReactQuillProps> {}
}
