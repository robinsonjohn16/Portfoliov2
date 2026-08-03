/**
 * blocks.js stores `icon` as a lucide-react component NAME (string) so that
 * file stays import-free / requireable from plain node scripts. This is the
 * one place that turns those names back into rendered icons.
 *
 * ponytail: a switch (not a `{name: Component}` map handed to `<Comp/>`) is
 * required here — the react-compiler eslint rule (react-hooks/static-components)
 * flags "const Comp = map[name]; <Comp/>" as creating a component during
 * render, even though it's a stable lookup. A switch keeps every JSX tag a
 * statically-known import. Add a `case` when a new block type ships.
 */
import {
  User,
  FileText,
  Briefcase,
  GraduationCap,
  Sparkles,
  FolderKanban,
  Award,
  Trophy,
  BookOpen,
  Languages,
  Link2,
  Heading,
  Type,
  List,
  Minus,
  MoveVertical,
  Shapes,
} from "lucide-react";

export function ResumeBlockIcon({ name, className }) {
  switch (name) {
    case "User": return <User className={className} />;
    case "FileText": return <FileText className={className} />;
    case "Briefcase": return <Briefcase className={className} />;
    case "GraduationCap": return <GraduationCap className={className} />;
    case "Sparkles": return <Sparkles className={className} />;
    case "FolderKanban": return <FolderKanban className={className} />;
    case "Award": return <Award className={className} />;
    case "Trophy": return <Trophy className={className} />;
    case "BookOpen": return <BookOpen className={className} />;
    case "Languages": return <Languages className={className} />;
    case "Link2": return <Link2 className={className} />;
    case "Heading": return <Heading className={className} />;
    case "Type": return <Type className={className} />;
    case "List": return <List className={className} />;
    case "Minus": return <Minus className={className} />;
    case "MoveVertical": return <MoveVertical className={className} />;
    default: return <Shapes className={className} />;
  }
}
