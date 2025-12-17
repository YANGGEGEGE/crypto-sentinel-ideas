import { Layout, Card, Typography, Breadcrumb } from 'antd';
import { HomeOutlined, BulbOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import './index.css';

const { Content } = Layout;
const { Title, Paragraph, Text } = Typography;

// 简单的 Markdown 渲染器
function renderMarkdown(markdown: string): React.ReactNode {
  const lines = markdown.split('\n');
  const elements: React.ReactNode[] = [];
  let inCodeBlock = false;
  let codeContent = '';
  let inList = false;
  let listItems: React.ReactNode[] = [];
  let listType: 'ul' | 'ol' = 'ul';
  let inBlockquote = false;
  let blockquoteContent: string[] = [];

  const flushList = () => {
    if (inList && listItems.length > 0) {
      if (listType === 'ul') {
        elements.push(<ul key={`list-${elements.length}`} className="md-list">{listItems}</ul>);
      } else {
        elements.push(<ol key={`list-${elements.length}`} className="md-list">{listItems}</ol>);
      }
      listItems = [];
      inList = false;
    }
  };

  const flushBlockquote = () => {
    if (inBlockquote && blockquoteContent.length > 0) {
      elements.push(
        <blockquote key={`quote-${elements.length}`} className="md-blockquote">
          {blockquoteContent.map((line, i) => (
            <p key={i}>{renderInline(line)}</p>
          ))}
        </blockquote>
      );
      blockquoteContent = [];
      inBlockquote = false;
    }
  };

  // 渲染行内样式
  const renderInline = (text: string): React.ReactNode => {
    // 处理粗体、斜体、代码、链接等
    const parts: React.ReactNode[] = [];
    let remaining = text;
    let key = 0;

    while (remaining.length > 0) {
      // 复选框 - [ ] 或 - [x]
      const checkboxMatch = remaining.match(/^- \[([ x])\] /);
      if (checkboxMatch) {
        const checked = checkboxMatch[1] === 'x';
        parts.push(
          <span key={key++} className={`md-checkbox ${checked ? 'checked' : ''}`}>
            {checked ? '✅' : '⬜'}
          </span>
        );
        remaining = remaining.slice(checkboxMatch[0].length);
        continue;
      }

      // 粗体 **text**
      const boldMatch = remaining.match(/^\*\*(.+?)\*\*/);
      if (boldMatch) {
        parts.push(<strong key={key++}>{boldMatch[1]}</strong>);
        remaining = remaining.slice(boldMatch[0].length);
        continue;
      }

      // 斜体 *text*
      const italicMatch = remaining.match(/^\*([^*]+)\*/);
      if (italicMatch) {
        parts.push(<em key={key++}>{italicMatch[1]}</em>);
        remaining = remaining.slice(italicMatch[0].length);
        continue;
      }

      // 行内代码 `code`
      const codeMatch = remaining.match(/^`([^`]+)`/);
      if (codeMatch) {
        parts.push(<code key={key++} className="md-inline-code">{codeMatch[1]}</code>);
        remaining = remaining.slice(codeMatch[0].length);
        continue;
      }

      // 普通字符
      parts.push(remaining[0]);
      remaining = remaining.slice(1);
    }

    return parts;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // 代码块
    if (line.startsWith('```')) {
      if (!inCodeBlock) {
        flushList();
        flushBlockquote();
        inCodeBlock = true;
        codeContent = '';
      } else {
        elements.push(
          <pre key={`code-${i}`} className="md-code-block">
            <code>{codeContent}</code>
          </pre>
        );
        inCodeBlock = false;
      }
      continue;
    }

    if (inCodeBlock) {
      codeContent += (codeContent ? '\n' : '') + line;
      continue;
    }

    // 引用块
    if (line.startsWith('> ')) {
      flushList();
      inBlockquote = true;
      blockquoteContent.push(line.slice(2));
      continue;
    } else if (inBlockquote && line.trim() === '') {
      flushBlockquote();
      continue;
    } else if (inBlockquote) {
      flushBlockquote();
    }

    // 空行
    if (line.trim() === '') {
      flushList();
      continue;
    }

    // 分隔线
    if (line.match(/^---+$/)) {
      flushList();
      elements.push(<hr key={`hr-${i}`} className="md-hr" />);
      continue;
    }

    // 标题
    const h1Match = line.match(/^# (.+)$/);
    if (h1Match) {
      flushList();
      elements.push(<Title key={`h1-${i}`} level={1} className="md-h1">{h1Match[1]}</Title>);
      continue;
    }

    const h2Match = line.match(/^## (.+)$/);
    if (h2Match) {
      flushList();
      elements.push(<Title key={`h2-${i}`} level={2} className="md-h2">{h2Match[1]}</Title>);
      continue;
    }

    const h3Match = line.match(/^### (.+)$/);
    if (h3Match) {
      flushList();
      elements.push(<Title key={`h3-${i}`} level={3} className="md-h3">{h3Match[1]}</Title>);
      continue;
    }

    const h4Match = line.match(/^#### (.+)$/);
    if (h4Match) {
      flushList();
      elements.push(<Title key={`h4-${i}`} level={4} className="md-h4">{h4Match[1]}</Title>);
      continue;
    }

    // 无序列表
    const ulMatch = line.match(/^[-*] (.+)$/);
    if (ulMatch) {
      if (!inList || listType !== 'ul') {
        flushList();
        inList = true;
        listType = 'ul';
      }
      listItems.push(<li key={`li-${i}`}>{renderInline(ulMatch[1])}</li>);
      continue;
    }

    // 有序列表
    const olMatch = line.match(/^(\d+)\. (.+)$/);
    if (olMatch) {
      if (!inList || listType !== 'ol') {
        flushList();
        inList = true;
        listType = 'ol';
      }
      listItems.push(<li key={`li-${i}`}>{renderInline(olMatch[2])}</li>);
      continue;
    }

    // 普通段落
    flushList();
    elements.push(<Paragraph key={`p-${i}`} className="md-paragraph">{renderInline(line)}</Paragraph>);
  }

  flushList();
  flushBlockquote();

  return elements;
}

function Ideas() {
  const [markdown, setMarkdown] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 从静态文件加载 markdown 内容
    fetch('/ideas.md')
      .then(res => res.text())
      .then(text => {
        setMarkdown(text);
        setLoading(false);
      })
      .catch(() => {
        // 如果无法加载，使用默认内容
        setMarkdown(`# 💡 我的想法

欢迎来到想法页面！

编辑 \`apps/frontend/public/ideas.md\` 文件来添加你的想法。
`);
        setLoading(false);
      });
  }, []);

  return (
    <Layout className="ideas-layout">
      <Content className="ideas-content">
        <div className="ideas-container">
          <Breadcrumb
            className="ideas-breadcrumb"
            items={[
              {
                title: <Link to="/"><HomeOutlined /> 首页</Link>,
              },
              {
                title: <><BulbOutlined /> 想法</>
              },
            ]}
          />

          <Card className="ideas-card" loading={loading}>
            <div className="markdown-content">
              {renderMarkdown(markdown)}
            </div>
          </Card>

          <div className="ideas-footer">
            <Text type="secondary">
              💡 提示: 编辑 <code>apps/frontend/public/ideas.md</code> 文件来更新内容
            </Text>
          </div>
        </div>
      </Content>
    </Layout>
  );
}

export default Ideas;
