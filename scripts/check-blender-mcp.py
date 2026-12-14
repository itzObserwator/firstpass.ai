import asyncio, json, logging
from datetime import timedelta
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

logging.getLogger().setLevel(logging.WARNING)

async def main():
    params = StdioServerParameters(command='/Users/sravan/.local/bin/mcp-for-blender', env={'BLENDERMCP_NO_UPDATE_CHECK':'1'})
    async with stdio_client(params) as (read, write):
        async with ClientSession(read, write, read_timeout_seconds=timedelta(seconds=30)) as session:
            init = await session.initialize()
            result = await session.list_tools()
            names = [tool.name for tool in result.tools]
            print('MCP initialization:', init.serverInfo.name)
            print('Available tool count:', len(names))
            tool = next(tool for tool in result.tools if tool.name == 'get_scene_info')
            required = tool.inputSchema.get('required', [])
            args = {name:'Verify local Blender connection for Firstpass' for name in required}
            info = await session.call_tool('get_scene_info', args)
            print('Scene query isError:', info.isError)
            for item in info.content:
                if getattr(item,'text',None): print(item.text[:1800])
            if info.isError: raise RuntimeError('Blender scene query failed')
asyncio.run(main())
