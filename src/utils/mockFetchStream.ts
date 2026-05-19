const MOCK_RESPONSES = [
  `Large language models process text by breaking input into tokens and 
predicting the most likely next token based on patterns learned during 
training. Each token is selected using a probability distribution shaped 
by temperature and sampling parameters. The model does not retrieve facts 
from a database but instead generates responses based on statistical 
relationships encoded in billions of parameters. This means outputs can 
be fluent and coherent while still being factually incorrect. Enterprise 
deployments typically add retrieval layers, guardrails, and fine-tuning 
to make model behavior more reliable and domain-specific for production use.`,

  `On-device inference runs model computations locally on the hardware 
rather than sending data to a remote server. This reduces latency 
significantly since there is no network round trip involved. It also 
improves privacy because sensitive input data never leaves the device. 
The tradeoff is that on-device models must be smaller and more efficient 
than their cloud counterparts. Techniques like quantization, pruning, and 
knowledge distillation are used to compress large models into sizes that 
fit within the memory and compute constraints of edge devices like phones 
and embedded systems without significant loss in output quality.`,

  `Streaming inference improves the perceived responsiveness of AI systems 
by delivering tokens incrementally rather than waiting for the full 
response to be generated. From a user experience perspective this feels 
significantly faster even when total generation time is identical. The 
frontend receives a server-sent event stream and renders each token as 
it arrives using a ReadableStream reader. Enterprise systems benefit from 
streaming because it allows downstream processes to begin parsing or 
acting on output before generation completes. Backpressure handling and 
proper abort signal propagation are critical for production-grade 
streaming implementations to avoid memory leaks and dangling connections.`,

  `Transformer models use an attention mechanism to weigh the relevance 
of every token in the context window against every other token. This 
allows the model to capture long-range dependencies that earlier 
recurrent architectures struggled with. The quadratic complexity of 
attention with respect to sequence length is a known bottleneck and 
has driven research into efficient attention variants like sparse 
attention, linear attention, and sliding window approaches. Modern 
frontier models use techniques like grouped query attention and key 
value caching to reduce memory pressure during inference and enable 
longer effective context windows for enterprise document processing tasks.`,
];

export const mockFetchStream = async (
  _prompt: string,
  signal?: AbortSignal
): Promise<Response> => {
  const encoder = new TextEncoder();

  // Pick response based on prompt content, or random
  const responseText =
    MOCK_RESPONSES[
      Math.floor(Math.random() * MOCK_RESPONSES.length)
    ];

  // Tokenize into words preserving punctuation
  const tokens = responseText
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let i = 0;

      const push = () => {
        if (signal?.aborted) {
          controller.error(
            new DOMException("Stream aborted", "AbortError")
          );
          return;
        }

        if (i >= tokens.length) {
          controller.enqueue(
            encoder.encode("data: [DONE]\n\n")
          );
          controller.close();
          console.log("[DEBUG] Stream closed cleanly");
          return;
        }

        const chunk = `data: ${tokens[i]}\n\n`;
        console.log("[DEBUG] Enqueuing token:", tokens[i]);
        controller.enqueue(encoder.encode(chunk));
        i++;

        // Vary delay slightly for realism
        setTimeout(push, 35 + Math.random() * 45);
      };

      push();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
    },
  });
};