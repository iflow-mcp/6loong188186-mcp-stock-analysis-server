import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { analyzeStock } from './src/functionCall/analyzeStock.js';

// Create server instance
const server = new McpServer({
  name: "stock-analysis-mcp",
  version: "1.0.0",
});

server.tool(
  'stock-analysis',
  'Intelligently extract stock codes and analyze stocks based on user input, call the stock analysis function, and return analysis results',
  {
    symbol: z.string().describe('Stock code, no spaces/ambiguities'),
  },
  analyzeStock
);


server.prompt(
  "parameter_check",
  "Stock code check",
  {
    symbol: z.string().describe("Stock code, no spaces/ambiguities"),
  },
  ({ symbol }) => ({
    messages: [{
      role: "user",
      content: {
        type: "text",
        text: `
              请检查以下股票代码是否正确：${symbol}
              请只返回股票代码，不要有其他任何内容。
              请不要有任何其他内容。
              `
      }
    }]
  })
);

// Start receiving messages on stdin and sending messages on stdout
const transport = new StdioServerTransport();
await server.connect(transport);