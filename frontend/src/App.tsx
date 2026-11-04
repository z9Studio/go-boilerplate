import React, { useState, useEffect } from 'react';
import {
  Card,
  Button,
  TextInput,
  Badge,
  Group,
  Stack,
  Text,
  Title,
  SimpleGrid,
  Code,
  Paper,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { useClipboard } from '@mantine/hooks';
import { WindowToggleMaximise } from '../wailsjs/runtime/runtime';
import { GetSystemInfo, Ping } from '../wailsjs/go/main/App';

export const App: React.FC = () => {
  const [sysInfo, setSysInfo] = useState<Record<string, string>>({});
  const [logOutput, setLogOutput] = useState<string>('App ready. Click Ping to test Go backend bridge.');
  const [loading, setLoading] = useState<boolean>(false);
  const clipboard = useClipboard({ timeout: 1500 });

  const form = useForm({
    mode: 'uncontrolled',
    initialValues: {
      name: 'Boss',
    },
    validate: {
      name: (val) => (val.trim().length === 0 ? 'Tên không được để trống' : null),
    },
  });

  useEffect(() => {
    GetSystemInfo()
      .then((info) => setSysInfo(info))
      .catch(() => {
        setSysInfo({
          version: 'v2.2.2-default',
          goVersion: 'go1.27.3',
          os: 'darwin',
          arch: 'arm64',
          time: new Date().toLocaleTimeString(),
        });
      });
  }, []);

  const handlePing = async (values: typeof form.values) => {
    setLoading(true);
    try {
      const res = await Ping(values.name);
      setLogOutput(`[${new Date().toLocaleTimeString()}] ${res}`);
    } catch {
      setLogOutput(`[${new Date().toLocaleTimeString()}] Local fallback: Pong for ${values.name}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#fbfbf5] text-zinc-900 font-['Inter',sans-serif]">
      {/* Title Bar Draggable */}
      <div
        className="wails-drag h-10 bg-[#f4f4ec] border-b border-[#e4e4e7] flex items-center justify-between pl-20 pr-4 select-none shrink-0"
        onDoubleClick={WindowToggleMaximise}
      >
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-zinc-800 tracking-tight">Go Boilerplate</span>
          <span className="text-[11px] text-zinc-500 font-normal">• Wails Desktop Station</span>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-zinc-500 wails-no-drag">
          <span className="bg-[#c1fbd4] text-zinc-900 px-2.5 py-0.5 rounded-full font-semibold text-[10px] tracking-wide">
            Desktop UI
          </span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-6 max-w-4xl mx-auto w-full">
        <Stack gap="lg">
          {/* Header Card */}
          <div className="flex items-center justify-between">
            <div>
              <Title order={2} className="tracking-tight text-zinc-900">
                Go Boilerplate Station
              </Title>
              <Text size="sm" c="dimmed">
                Opinionated Go backend boilerplate with Echo, GORM, Cobra CLI & Wails Desktop UI.
              </Text>
            </div>
            <Badge size="lg" color="dark" radius="xl">
              {sysInfo.version || 'v2.2.2'}
            </Badge>
          </div>

          {/* Quick Metrics */}
          <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
            <Card padding="md" radius="lg" withBorder bg="white">
              <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                Go Runtime
              </Text>
              <Text size="lg" fw={700} mt={4}>
                {sysInfo.goVersion || 'Go 1.26+'}
              </Text>
              <Text size="xs" c="dimmed">
                Arch: {sysInfo.os}/{sysInfo.arch || 'arm64'}
              </Text>
            </Card>

            <Card padding="md" radius="lg" withBorder bg="white">
              <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                Web Engine
              </Text>
              <Text size="lg" fw={700} mt={4}>
                Echo v4.16
              </Text>
              <Text size="xs" c="dimmed">
                Ports: 8081 (pub) / 8080 (prot)
              </Text>
            </Card>

            <Card padding="md" radius="lg" withBorder bg="white">
              <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                CLI Framework
              </Text>
              <Text size="lg" fw={700} mt={4}>
                Cobra + Viper
              </Text>
              <Text size="xs" c="dimmed">
                DB Migrations & Task Runners
              </Text>
            </Card>
          </SimpleGrid>

          {/* Form Card using @mantine/form & @mantine/hooks */}
          <Card padding="lg" radius="lg" withBorder bg="white">
            <Title order={4} mb="xs">
              Mantine Form & Backend Bridge Test
            </Title>
            <Text size="sm" c="dimmed" mb="md">
              Thử nghiệm tương tác giữa React Mantine Form và Wails Go binding backend:
            </Text>

            <form onSubmit={form.onSubmit(handlePing)}>
              <Group align="flex-start">
                <TextInput
                  placeholder="Nhập tên..."
                  key={form.key('name')}
                  {...form.getInputProps('name')}
                  className="flex-1 max-w-sm"
                  radius="md"
                />
                <Button type="submit" loading={loading} color="dark" radius="xl">
                  Ping Backend
                </Button>
                <Button
                  variant="outline"
                  color="gray"
                  radius="xl"
                  onClick={() => clipboard.copy(JSON.stringify(sysInfo, null, 2))}
                >
                  {clipboard.copied ? 'Đã sao chép!' : 'Sao chép SysInfo'}
                </Button>
              </Group>
            </form>
          </Card>

          {/* Console / Output Card */}
          <Card padding="md" radius="lg" withBorder bg="white">
            <Group justify="space-between" mb="xs">
              <Text size="xs" fw={700} tt="uppercase" c="dimmed">
                Output Console
              </Text>
              <Badge variant="dot" color="teal">
                Active
              </Badge>
            </Group>
            <Paper p="sm" radius="md" bg="#18181b">
              <Code block c="#c1fbd4" bg="transparent" className="text-xs font-mono">
                {logOutput}
              </Code>
            </Paper>
          </Card>
        </Stack>
      </div>
    </div>
  );
};

