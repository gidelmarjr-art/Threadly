import "react";
declare module "react" { interface CSSProperties { [variavel: `--${string}`]: string | number | undefined } }
