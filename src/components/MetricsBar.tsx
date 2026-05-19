import { memo } from "react";

type MetricsBarProps = {
  tokenCount: number;
  tokensPerSecond: number;
};

const MetricsBar = ({
  tokenCount,
  tokensPerSecond,
}: MetricsBarProps) => {

  return (
    <section
      aria-label="Streaming metrics"
      className="flex flex-wrap gap-4"
    >

      <div className="bg-white border rounded-2xl px-5 py-4 min-w-[160px] shadow-sm">

        <p className="text-sm text-gray-500">
          Tokens Streamed
        </p>

        <p className="text-3xl font-bold text-black">
          {tokenCount}
        </p>

      </div>

      <div className="bg-white border rounded-2xl px-5 py-4 min-w-[160px] shadow-sm">

        <p className="text-sm text-gray-500">
          Tokens / Second
        </p>

        <p className="text-3xl font-bold text-black">
          {tokensPerSecond.toFixed(2)}
        </p>

      </div>

    </section>
  );
};

export default memo(MetricsBar);